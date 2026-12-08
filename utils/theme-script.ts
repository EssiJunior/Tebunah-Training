// Shared by the server root layout and the client theme hooks, so no 'use client'.

export const THEME_STORAGE_KEY = 'theme'

/**
 * Runs in <head> before the first paint (see app/layout.tsx), so the page never
 * flashes the wrong theme. A saved choice wins; otherwise the system setting.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}catch(e){}})()`
