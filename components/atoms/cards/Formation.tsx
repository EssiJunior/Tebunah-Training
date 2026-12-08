"use client"

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { CATEGORY_COLORS } from "@/data/formations";
import { useLocale, useTranslations } from "next-intl";
import Button from "../Button";

import AvailabiliteNow from "../status/AvailabiliteNow";
import AvailableSoon from "../status/AvailableSoon";
import Popular from "../status/Popular";
import Category from "../status/Category";

const Formation = ({ f, index }: { f: Formation; index: number }) => {
    const t = useTranslations('Formations')
    const tData = useTranslations('formations')
    const tCTA = useTranslations('CTA')

    const [hovered, setHovered] = useState(false)
    const [tilt, setTilt] = useState({ x: 0, y: 0 })
    const [mode, setMode] = useState<'onsite' | 'online'>('onsite')
    const ref = useRef<HTMLDivElement>(null)

    const onMove = (e: React.MouseEvent) => {
        const el = ref.current; if (!el) return
        const r = el.getBoundingClientRect()
        setTilt({
            x: ((e.clientX - r.left) / r.width - 0.5) * 12,
            y: -((e.clientY - r.top) / r.height - 0.5) * 12,
        })
    }

    const locale = useLocale()
    const displayPrice = mode === 'onsite' ? f.priceOnsiteLabel : f.priceOnlineLabel

    return (
        <aside className="block group">
            <motion.div
                ref={ref}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45, delay: index * 0.04, ease: [0.25, 0.46, 0.45, 0.94] }}
                onMouseMove={onMove}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }) }}
                style={{
                    transform: `perspective(800px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                    // Non-featured borders come from the theme classes below.
                    border: f.featured ? `1px solid rgba(200,242,58,${hovered ? '0.45' : '0.2'})` : undefined,
                    boxShadow: hovered && f.featured ? '0 0 40px rgba(200,242,58,0.05)' : 'none',
                }}
                className={[
                    'relative flex flex-col gap-3 p-6 rounded-px overflow-hidden transition-all duration-200 h-full',
                    hovered ? 'bg-surface2-light dark:bg-surface2' : 'bg-surface-light dark:bg-surface',
                    f.featured ? '' : hovered ? 'border-[0.5px] border-black/14 dark:border-white/10' : 'border-[0.5px] border-black/8 dark:border-white/6',
                    !f.availableNow ? 'opacity-60' : '',
                ].join(' ')}
            >
                {hovered && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute -top-16 -right-10 w-48 h-48 rounded-full pointer-events-none"
                        style={{
                            background: f.featured ? 'rgba(200,242,58,0.04)' : 'rgb(var(--contrast-rgb) / 0.02)',
                            filter: 'blur(40px)',
                        }}
                    />
                )}

                {/* Tag row */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center justify-between w-full gap-2">
                        <Category category={f.category} />

                        {f.availableNow ? (
                            <AvailabiliteNow />
                        ) : (
                            <AvailableSoon />
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        {f.featured && (
                            <Popular />
                        )}
                    </div>
                </div>

                {/* Title */}
                <h3 className={[
                    'text-[15px] leading-[1.1]! flex-1',
                    f.featured ? 'text-accent-light dark:text-accent' : 'text-ink-light dark:text-ink',
                ].join(' ')}
                    style={{ color: CATEGORY_COLORS[f.category] }}>
                    {tData(`${f.id}.title`)}
                </h3>

                {/* Description */}
                <p className="text-[11px] text-black/45 dark:text-white/30 leading-[1.7]">
                    {tData(`${f.id}.description`)}
                </p>

                {/* Meta */}
                <div className="flex gap-4 flex-wrap">
                    {([
                        [t('targetLabel'), tData(`${f.id}.target`)],
                        [t('durationLabel'), `${tData(`${f.id}.duration`)} · ${tData(`${f.id}.hoursTotal`)}`],
                    ] as [string, string][]).map(([k, v]) => (
                        <div key={k}>
                            <div className=" text-[9px] text-black/35 dark:text-white/20 tracking-widest uppercase mb-0.5">{k}</div>
                            <div className="font-mono text-[10px] text-black/60 dark:text-white/45">{v}</div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="flex items-end justify-between pt-4 mt-1 border-t border-black/8 dark:border-white/6">
                    <div className="flex flex-col gap-1">
                        <div className="text-2xl font-extrabold text-accent-light dark:text-accent">{displayPrice}</div>
                        <div
                            className="flex gap-0 rounded-px overflow-hidden border border-black/10 dark:border-white/8 w-fit"
                            onClick={e => e.preventDefault()}
                        >
                            {(['onsite', 'online'] as const).map(m => (
                                <button
                                    key={m}
                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMode(m) }}
                                    className={[
                                        'font-mono text-[9px] px-2.5 py-1 tracking-widest transition-colors duration-150',
                                        mode === m
                                            ? 'bg-black/8 dark:bg-white/10 text-black/75 dark:text-white/70'
                                            : 'text-black/40 dark:text-white/25 hover:text-black/55 dark:hover:text-white/40',
                                    ].join(' ')}
                                >
                                    {m === 'onsite' ? t('onsite') : t('online')}
                                </button>
                            ))}
                        </div>
                    </div>
                    <Button className={`h-full transition-colors duration-200 ease-in ${hovered ? 'bg-accent text-bg' : 'bg-transparent text-black/55 dark:text-white/40'}`}>
                        <motion.a
                            href={`/${locale}/formations/${f.id}`}
                            animate={{ x: hovered ? 4 : 0 }}
                            className="text-sm transition-colors w-full h-full flex justify-center items-center"
                        >
                            {tCTA("register")}
                        </motion.a>
                    </Button>
                </div>
            </motion.div>
        </aside>
    )
}


export default Formation