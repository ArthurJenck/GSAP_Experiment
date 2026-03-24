'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useTransitionContext } from '@/context/TransitionContext'
import DebugPane from './DebugPane'
import '../styles/DiagonalBands.css'

interface Cfg {
    entranceDelay: number
    entranceDuration: number
    entranceEase: string
    hideDuration: number
    hideEase: string
    hideThreshold: number
    showThreshold: number
    showDelay: number
    bandOverlap: number
    rotation: number
    color: string
    bandThickness: number
    transitionDuration: number
    transitionEase: string
}

export default function DiagonalBands() {
    const topRef = useRef<HTMLDivElement>(null)
    const bottomRef = useRef<HTMLDivElement>(null)
    const hiddenRef = useRef(false)
    const rafRef = useRef<number>(0)
    const playEntranceRef = useRef<(() => void) | null>(null)
    const closeForTransitionRef = useRef<((cb: () => void) => void) | null>(
        null,
    )
    const openAfterTransitionRef = useRef<((cb: () => void) => void) | null>(
        null,
    )
    const transitionStateRef = useRef<string>('idle')
    const [debugVisible, setDebugVisible] = useState(false)
    const cfg = useRef<Cfg>({
        entranceDelay: 0.35,
        entranceDuration: 1.5,
        entranceEase: 'elastic.out(1, 0.5)',
        hideDuration: 0.4,
        hideEase: 'power3.inOut',
        hideThreshold: 0.05,
        showThreshold: 0.05,
        showDelay: 175,
        bandOverlap: 85,
        rotation: -8,
        color: '#F5C340',
        bandThickness: 95,
        transitionDuration: 0.65,
        transitionEase: 'power3.inOut',
    })

    const { transitionState, onClosingComplete, onOpeningComplete } =
        useTransitionContext()

    useEffect(() => {
        const top = topRef.current
        const bottom = bottomRef.current
        if (!top || !bottom) return
        const c = cfg.current

        document.documentElement.style.setProperty(
            '--band-rotation',
            `${Math.abs(c.rotation)}deg`,
        )
        document.documentElement.style.setProperty(
            '--band-thickness',
            `${c.bandThickness}px`,
        )
        gsap.set([top, bottom], { rotation: c.rotation })

        // CSS height = 50vh + tan(rotation) * 100vw + bandThickness
        const getBandHeight = () =>
            window.innerHeight * 0.5 +
            Math.tan((Math.abs(c.rotation) * Math.PI) / 180) *
                window.innerWidth +
            c.bandThickness

        const getRestY = () => c.bandOverlap - getBandHeight()

        const getHiddenY = () => getBandHeight() + 80

        const getClosedY = () => {
            const h = getBandHeight()
            const cornerCoverage =
                (Math.tan((Math.abs(c.rotation) * Math.PI) / 180) *
                    window.innerWidth) /
                2
            return window.innerHeight / 2 - h + cornerCoverage + 60
        }

        gsap.set(top, { y: -getHiddenY() })
        gsap.set(bottom, { y: getHiddenY() })
        gsap.set([top, bottom], { opacity: 1 })

        const animateIn = (delay = 0) => {
            hiddenRef.current = false
            const restY = getRestY()
            gsap.to(top, {
                y: restY,
                duration: c.entranceDuration,
                ease: c.entranceEase,
                overwrite: true,
                delay,
            })
            gsap.to(bottom, {
                y: -restY,
                duration: c.entranceDuration,
                ease: c.entranceEase,
                overwrite: true,
                delay,
            })
        }

        const playEntrance = () => {
            const hiddenY = getHiddenY()
            gsap.set(top, { y: -hiddenY })
            gsap.set(bottom, { y: hiddenY })
            animateIn(c.entranceDelay)
        }

        playEntranceRef.current = playEntrance

        closeForTransitionRef.current = (onComplete: () => void) => {
            const closedY = getClosedY()
            gsap.to(top, {
                y: closedY,
                duration: c.transitionDuration,
                ease: c.transitionEase,
                overwrite: true,
                onComplete,
            })
            gsap.to(bottom, {
                y: -closedY,
                duration: c.transitionDuration,
                ease: c.transitionEase,
                overwrite: true,
            })
        }

        openAfterTransitionRef.current = (onComplete: () => void) => {
            hiddenRef.current = false
            const restY = getRestY()
            gsap.to(top, {
                y: restY,
                duration: c.entranceDuration,
                ease: c.entranceEase,
                overwrite: true,
            })
            gsap.to(bottom, {
                y: -restY,
                duration: c.entranceDuration,
                ease: c.entranceEase,
                overwrite: true,
                onComplete,
            })
        }

        playEntrance()

        const hide = () => {
            if (hiddenRef.current) return
            hiddenRef.current = true
            const hiddenY = getHiddenY()
            gsap.to(top, {
                y: -hiddenY,
                duration: c.hideDuration,
                ease: c.hideEase,
                overwrite: true,
            })
            gsap.to(bottom, {
                y: hiddenY,
                duration: c.hideDuration,
                ease: c.hideEase,
                overwrite: true,
            })
        }

        const show = () => {
            if (!hiddenRef.current) return
            animateIn()
        }

        let lastScrollY = window.scrollY
        let lastScrollTime = performance.now()
        let velocity = 0
        let belowSince: number | null = null

        const checkVelocity = () => {
            const elapsed = performance.now() - lastScrollTime
            const v = elapsed > 100 ? 0 : velocity

            if (v >= c.hideThreshold) {
                hide()
                belowSince = null
            } else if (v < c.showThreshold) {
                if (belowSince === null) belowSince = performance.now()
                else if (performance.now() - belowSince >= c.showDelay) {
                    show()
                    belowSince = null
                    return
                }
            } else {
                belowSince = null
            }

            rafRef.current = requestAnimationFrame(checkVelocity)
        }

        const onScroll = () => {
            if (transitionStateRef.current !== 'idle') return
            const now = performance.now()
            const dt = now - lastScrollTime
            if (dt > 0) velocity = Math.abs(window.scrollY - lastScrollY) / dt
            lastScrollY = window.scrollY
            lastScrollTime = now
            cancelAnimationFrame(rafRef.current)
            rafRef.current = requestAnimationFrame(checkVelocity)
        }

        window.addEventListener('scroll', onScroll, { passive: true })

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'd') setDebugVisible((v) => !v)
        }
        window.addEventListener('keydown', onKeyDown)

        let resizeTimer: ReturnType<typeof setTimeout> | null = null
        const onResize = () => {
            if (resizeTimer) clearTimeout(resizeTimer)
            resizeTimer = setTimeout(() => {
                if (transitionStateRef.current !== 'idle') return
                if (hiddenRef.current) {
                    gsap.to(top, { y: -getHiddenY() })
                    gsap.to(bottom, { y: getHiddenY() })
                } else {
                    const restY = getRestY()
                    gsap.to(top, { y: restY })
                    gsap.to(bottom, { y: -restY })
                }
            }, 150)
        }
        window.addEventListener('resize', onResize)

        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('keydown', onKeyDown)
            window.removeEventListener('resize', onResize)
            if (resizeTimer) clearTimeout(resizeTimer)
            cancelAnimationFrame(rafRef.current)
        }
    }, [])

    useEffect(() => {
        transitionStateRef.current = transitionState
        if (transitionState === 'closing') {
            closeForTransitionRef.current?.(onClosingComplete)
        } else if (transitionState === 'opening') {
            openAfterTransitionRef.current?.(onOpeningComplete)
        }
    }, [transitionState, onClosingComplete, onOpeningComplete])

    return (
        <>
            <div ref={topRef} className="band band--top" />
            <div ref={bottomRef} className="band band--bottom" />
            {debugVisible && (
                <DebugPane
                    cfg={cfg}
                    topRef={topRef}
                    bottomRef={bottomRef}
                    onReplay={() => playEntranceRef.current?.()}
                />
            )}
        </>
    )
}
