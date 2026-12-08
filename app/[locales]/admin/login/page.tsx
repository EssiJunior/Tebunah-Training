'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAdmin } from '@/context/AdminContext'
import Field from '@/components/atoms/Field'
import Logo from '@/components/atoms/Logo'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Button from '@/components/atoms/Button'
import { userSignIn } from '@/requests/auth'
import { setTimeout } from 'timers'
import { useAtomValue, useSetAtom } from 'jotai'
import { authUserActionsAtom, authUserAtom } from '@/store/auth/userAtoms'

export default function AdminLoginPage() {
  const dispatch = useSetAtom(authUserActionsAtom);
  const user = useAtomValue(authUserAtom);

  const router = useRouter()
  const pathname = usePathname()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [alert, setAlert] = useState({
    type: '',
    tag: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAlert({
      type: '',
      tag: '',
      message: ''
    })

    if (!email || !password) {
      if (!email) {
        setAlert({ type: 'error', tag: 'email', message: 'email is required' })
        return
      }
      if (!password) {
        setAlert({ type: 'error', tag: 'password', message: 'password is required' })
        return
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAlert({
        type: 'error',
        tag: 'email',
        message: 'Format email invalide'
      })
      return
    }

    setIsSubmitting(true)
    setAlert({
      type: '',
      tag: '',
      message: ''
    })

    setTimeout(() => {
      userSignIn(dispatch, { email, password }, setIsSubmitting, setAlert);
    }, 500)
  }

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg flex flex-col justify-center items-center px-4 relative overflow-hidden font-mono selection:bg-accent selection:text-bg">
      {/* Decorative background glow circles */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent-light/10 dark:bg-accent/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-accent-light/10 dark:bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-blue-ice/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 translate-x-1/2 translate-y-1/2 w-48 h-48 bg-fuchsia-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-[420px] border border-black/8 dark:border-white/6 bg-surface-light/50 dark:bg-surface/50 backdrop-blur-xl p-8 rounded-px md:shadow-2xl md:shadow-black/8 dark:md:shadow-black/45 relative z-10">

        {/* Branding & Logo */}
        <div className="text-center mb-8">
          <Logo className="inline-flex scale-110 mb-4" />
          <h6 className="text-[11px] text-black/45 dark:text-white/30 tracking-widest uppercase">
            Portail Administration
          </h6>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field
            label="addresse Email"
            input={
              <input
                type="text"
                inputMode='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: admin@tebunah.com"
                className="w-full"
                disabled={isSubmitting}
              />
            }
            error={alert.type === 'error' && alert.tag === 'email' ? alert.message : ''}
          />

          <Field
            label="Mot de Passe"
            input={
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  // pr-10! wins over Field's [&_input]:px-3, leaving room for the eye button.
                  className="w-full pr-10!"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  className="absolute inset-y-0 right-0 grid w-10 place-items-center text-black/40 hover:text-accent-light focus-visible:text-accent-light focus-visible:outline-none dark:text-white/30 dark:hover:text-accent dark:focus-visible:text-accent transition-colors disabled:opacity-50"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={showPassword ? 'hide' : 'show'}
                      initial={{ opacity: 0, scale: 0.6, rotate: -45 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.6, rotate: 45 }}
                      transition={{ duration: 0.15 }}
                      className="grid place-items-center"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
            }
            error={alert.type === 'error' && alert.tag === 'password' ? alert.message : ''}
          />

          <div className="w-full mt-8">
            {alert.type === 'error' && alert.tag === '' && alert.message && <motion.p
              initial={{ opacity: 0, y: -15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center  gap-2 text-red-600 dark:text-red-400 bg-red-400/10 px-2 py-1 mb-4 rounded-lg text-[13px] overflow-hidden text-ellipsis whitespace-nowrap">
              <AlertCircle size={16} />
              {alert.message}
            </motion.p>}
            <Button
              type="submit"
              isLoading={isSubmitting}
              className={`w-full py-3.5 text-[14px] tracking-widest uppercase transition-all duration-200 mt-6 `}
            >
              Se Connecter
            </Button>
          </div>
        </form>
      </div>

      {/* Footer disclaimer */}
      <p className="mt-8 text-[10px] text-black/35 dark:text-white/20 tracking-wider">
        © 2026 Tebunah Training. Tous droits réservés.
      </p>
    </div>
  )
}
