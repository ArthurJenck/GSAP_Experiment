'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

type TransitionState = 'idle' | 'closing' | 'opening'

interface TransitionContextValue {
    transitionState: TransitionState
    transitionTo: (path: string) => void
    onClosingComplete: () => void
    onOpeningComplete: () => void
}

const TransitionContext = createContext<TransitionContextValue | null>(null)

export function TransitionProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const [state, setState] = useState<TransitionState>('idle')
    const pendingPathRef = useRef<string | null>(null)

    const transitionTo = useCallback(
        (path: string) => {
            if (state !== 'idle') return
            if (path === pathname) return
            pendingPathRef.current = path
            setState('closing')
        },
        [state, pathname],
    )

    const onClosingComplete = useCallback(() => {
        if (!pendingPathRef.current) return
        router.push(pendingPathRef.current)
    }, [router])

    const onOpeningComplete = useCallback(() => {
        pendingPathRef.current = null
        setState('idle')
    }, [])

    useEffect(() => {
        if (state === 'closing') {
            const timeout = setTimeout(() => setState('opening'), 400)
            return () => clearTimeout(timeout)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname])

    return (
        <TransitionContext.Provider value={{ transitionState: state, transitionTo, onClosingComplete, onOpeningComplete }}>
            {children}
        </TransitionContext.Provider>
    )
}

export function useTransitionContext() {
    const ctx = useContext(TransitionContext)
    if (!ctx) throw new Error('useTransitionContext must be used within TransitionProvider')
    return ctx
}
