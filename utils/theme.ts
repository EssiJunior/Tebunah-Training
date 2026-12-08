'use client'

import { useLayoutEffect, useSyncExternalStore } from 'react'
import { THEME_STORAGE_KEY } from '@/utils/theme-script'

export type Theme = 'light' | 'dark'

function readStored(): Theme | null {
    try {
        const t = localStorage.getItem(THEME_STORAGE_KEY)
        return t === 'light' || t === 'dark' ? t : null
    } catch {
        return null
    }
}

function systemTheme(): Theme {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Applies the theme to <html>. Saves it unless it only follows the system. */
export function applyTheme(theme: Theme, persist = true) {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    if (persist) {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme)
        } catch {
            // Storage blocked (private mode): the theme still applies for this visit.
        }
    }
}

function getSnapshot(): Theme {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

// The server can't know the theme. Hydration starts from this value, then React
// re-renders with the real one, so there is no hydration mismatch.
function getServerSnapshot(): Theme {
    return 'dark'
}

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    // Follow the system setting live while the visitor hasn't picked a theme.
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
        if (!readStored()) applyTheme(systemTheme(), false)
    }
    media.addEventListener('change', onSystemChange)

    return () => {
        observer.disconnect()
        media.removeEventListener('change', onSystemChange)
    }
}

/** Current theme, kept in sync with the class on <html>. */
export function useTheme(): Theme {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/**
 * In development, React Strict Mode remounts and resets the attributes of <html>,
 * which drops the class set by the init script. Re-apply it before paint.
 * This is a no-op in production.
 */
export function useThemeSync() {
    useLayoutEffect(() => {
        applyTheme(readStored() ?? systemTheme(), false)
    }, [])
}
