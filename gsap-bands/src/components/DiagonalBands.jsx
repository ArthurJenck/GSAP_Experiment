import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import DebugPane from './DebugPane'
import './DiagonalBands.css'

export default function DiagonalBands() {
    const topRef = useRef(null)
    const bottomRef = useRef(null)
    const hiddenRef = useRef(false)
    const rafRef = useRef(null)
    const playEntranceRef = useRef(null)
    const [debugVisible, setDebugVisible] = useState(false)
    const cfg = useRef({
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
    })

    useEffect(() => {
        const top = topRef.current
        const bottom = bottomRef.current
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

        const getBandHeight = () =>
            Math.tan((Math.abs(c.rotation) * Math.PI) / 180) *
                window.innerWidth +
            c.bandThickness

        const getRestY = () => c.bandOverlap - getBandHeight()

        const getHiddenY = () => getBandHeight() + 80

        gsap.set(top, { y: -getHiddenY() })
        gsap.set(bottom, { y: getHiddenY() })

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
        let belowSince = null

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
            const now = performance.now()
            const dt = now - lastScrollTime
            if (dt > 0) velocity = Math.abs(window.scrollY - lastScrollY) / dt
            lastScrollY = window.scrollY
            lastScrollTime = now

            cancelAnimationFrame(rafRef.current)
            rafRef.current = requestAnimationFrame(checkVelocity)
        }

        window.addEventListener('scroll', onScroll, { passive: true })

        const onKeyDown = (e) => {
            if (e.key === 'd') setDebugVisible((v) => !v)
        }
        window.addEventListener('keydown', onKeyDown)

        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('keydown', onKeyDown)
            cancelAnimationFrame(rafRef.current)
        }
    }, [])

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
