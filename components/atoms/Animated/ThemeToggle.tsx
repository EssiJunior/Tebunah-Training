'use client'

// components/atoms/Animated/ThemeToggle.tsx

import { motion, useReducedMotion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useId, useRef } from 'react'
import { applyTheme, useTheme, type Theme } from '@/utils/theme'

const EASE = [0.76, 0, 0.24, 1] as const
const SPRING = { type: 'spring', stiffness: 260, damping: 22 } as const

// 8 sun rays, as [x1, y1, x2, y2] around the center (12, 12).
const RAYS = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    const r1 = 8.5
    const r2 = 11
    return [12 + r1 * Math.cos(a), 12 + r1 * Math.sin(a), 12 + r2 * Math.cos(a), 12 + r2 * Math.sin(a)]
})

/**
 * Sun / moon switch. The sun's rays fold in while a shadow circle slides over the
 * disc to carve a crescent. The new theme spreads from the button as a circle
 * (View Transitions API), with a plain switch where that isn't supported.
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
    const t = useTranslations('Navigation')
    const theme = useTheme()
    const reduce = !!useReducedMotion()
    const buttonRef = useRef<HTMLButtonElement>(null)
    const maskId = `theme-mask-${useId().replace(/:/g, '')}`

    const isDark = theme === 'dark'

    const toggle = () => {
        const next: Theme = isDark ? 'light' : 'dark'
        const btn = buttonRef.current

        if (reduce || !btn || typeof document.startViewTransition !== 'function') {
            applyTheme(next)
            return
        }

        const { left, top, width, height } = btn.getBoundingClientRect()
        const x = left + width / 2
        const y = top + height / 2
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

        const transition = document.startViewTransition(() => applyTheme(next))
        transition.ready
            .then(() => {
                document.documentElement.animate(
                    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                    { duration: 650, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
                )
            })
            .catch(() => {
                // Transition skipped (e.g. tab hidden): the theme is already applied.
            })
    }

    return (
        <motion.button
            ref={buttonRef}
            type="button"
            onClick={toggle}
            whileTap={{ scale: 0.9 }}
            aria-label={isDark ? t('themeToLight') : t('themeToDark')}
            title={isDark ? t('themeToLight') : t('themeToDark')}
            className={[
                'relative grid h-8.5 w-8.5 shrink-0 place-items-center overflow-hidden',
                'border border-black/10 bg-black/5 shadow-lg shadow-black/5 backdrop-blur-xl',
                'dark:border-white/10 dark:bg-white/5 dark:shadow-black/20',
                'text-accent-light transition-colors duration-200 hover:bg-black/8 dark:text-ink dark:hover:bg-white/10',
                'focus-visible:ring-1 focus-visible:ring-accent-light/60 focus-visible:outline-none dark:focus-visible:ring-accent/60',
                className,
            ].join(' ')}
        >
            <motion.svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
                initial={false}
                animate={{ rotate: isDark ? 40 : 90 }}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE }}
            >
                <mask id={maskId}>
                    <rect x="0" y="0" width="24" height="24" fill="white" />
                    {/* Shadow that slides over the disc to make the crescent. */}
                    <motion.circle
                        r="9"
                        fill="black"
                        initial={false}
                        animate={isDark ? { cx: 17, cy: 7 } : { cx: 30, cy: -6 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE }}
                    />
                </mask>

                <motion.circle
                    cx="12"
                    cy="12"
                    fill="currentColor"
                    mask={`url(#${maskId})`}
                    initial={false}
                    animate={{ r: isDark ? 9 : 5 }}
                    transition={reduce ? { duration: 0 } : SPRING}
                />

                <motion.g
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    style={{ originX: '12px', originY: '12px' }}
                    initial={false}
                    animate={isDark ? { opacity: 0, scale: 0.4, rotate: -45 } : { opacity: 1, scale: 1, rotate: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE, delay: isDark ? 0 : 0.15 }}
                >
                    {RAYS.map(([x1, y1, x2, y2], i) => (
                        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
                    ))}
                </motion.g>
            </motion.svg>
        </motion.button>
    )
}
