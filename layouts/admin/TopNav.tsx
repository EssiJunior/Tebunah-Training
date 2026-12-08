import ToggleLanguages from '@/components/atoms/ToggleLanguages'
import ThemeToggle from '@/components/atoms/Animated/ThemeToggle'
import { usePathname } from 'next/navigation'
import React from 'react'

const TopNav = () => {
    const pathname = usePathname()

    return (
        <header className="h-14 border-b border-black/8 dark:border-white/6 bg-surface-light/50 dark:bg-surface/50 backdrop-blur-md flex items-center justify-between px-8 z-10 shrink-0">
            <div>
                <h6 className="font-chonburi text-[14px] font-bold text-accent-light dark:text-accent">
                    {pathname?.includes('/formations')
                        ? 'Formations'
                        : pathname?.includes('/students')
                            ? 'Étudiants'
                            : pathname?.includes('/registrations')
                                ? 'Inscriptions'
                                : 'Dashboard'}
                </h6>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
                <span className="text-black/45 dark:text-white/30">Yaoundé, Cameroun</span>
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <ThemeToggle />
                <ToggleLanguages />
            </div>
        </header>
    )
}

export default TopNav