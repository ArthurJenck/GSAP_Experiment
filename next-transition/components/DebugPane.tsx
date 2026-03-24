'use client'

import gsap from 'gsap'
import { useEffect } from 'react'
import { Pane } from 'tweakpane'

const EASE_OPTIONS: Record<string, string> = {
    'elastic.out(1, 0.5)': 'elastic.out(1, 0.5)',
    'elastic.out(1.2, 0.4)': 'elastic.out(1.2, 0.4)',
    'elastic.out(0.8, 0.6)': 'elastic.out(0.8, 0.6)',
    'back.out(2)': 'back.out(2)',
    'back.out(3)': 'back.out(3)',
}

const HIDE_EASE_OPTIONS: Record<string, string> = {
    'power3.inOut': 'power3.inOut',
    'power2.inOut': 'power2.inOut',
    'power4.in': 'power4.in',
    'expo.in': 'expo.in',
}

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

interface DebugPaneProps {
    cfg: React.MutableRefObject<Cfg>
    topRef: React.RefObject<HTMLDivElement | null>
    bottomRef: React.RefObject<HTMLDivElement | null>
    onReplay: () => void
}

export default function DebugPane({ cfg, topRef, bottomRef, onReplay }: DebugPaneProps) {
    useEffect(() => {
        const top = topRef.current
        const bottom = bottomRef.current
        const c = cfg.current

        const pane = new Pane({ title: 'GSAP Debug' })
        const paneEl = pane.element.parentElement as HTMLElement
        paneEl.style.zIndex = '200'
        paneEl.style.position = 'fixed'
        paneEl.style.maxHeight = '90vh'
        paneEl.style.overflowY = 'auto'

        const f1 = pane.addFolder({ title: 'Entrance' })
        f1.addBinding(c, 'entranceDelay', { min: 0, max: 2, step: 0.05, label: 'delay (s)' })
        f1.addBinding(c, 'entranceDuration', { min: 0.1, max: 3, step: 0.05, label: 'duration (s)' })
        f1.addBinding(c, 'entranceEase', { options: EASE_OPTIONS, label: 'ease' })
        f1.addButton({ title: '▶ Replay entrance' }).on('click', onReplay)

        const f2 = pane.addFolder({ title: 'Hide on scroll' })
        f2.addBinding(c, 'hideDuration', { min: 0.1, max: 1.5, step: 0.05, label: 'duration (s)' })
        f2.addBinding(c, 'hideEase', { options: HIDE_EASE_OPTIONS, label: 'ease' })
        f2.addBinding(c, 'hideThreshold', { min: 0, max: 5, step: 0.05, label: 'hide above (px/ms)' })
        f2.addBinding(c, 'showThreshold', { min: 0, max: 5, step: 0.05, label: 'show below (px/ms)' })
        f2.addBinding(c, 'showDelay', { min: 0, max: 1500, step: 25, label: 'show delay (ms)' })
        f2.addBinding(c, 'bandOverlap', { min: 0, max: 200, step: 5, label: 'band overlap (px)' })

        const f3 = pane.addFolder({ title: 'Style' })
        f3.addBinding(c, 'rotation', { min: -25, max: 25, step: 0.5, label: 'rotation (deg)' })
            .on('change', ({ value }: { value: number }) => {
                document.documentElement.style.setProperty('--band-rotation', `${Math.abs(value)}deg`)
                if (top && bottom) gsap.set([top, bottom], { rotation: value })
            })
        f3.addBinding(c, 'color', { label: 'color' })
            .on('change', ({ value }: { value: string }) => {
                if (top) top.style.background = value
                if (bottom) bottom.style.background = value
            })
        f3.addBinding(c, 'bandThickness', { min: 0, max: 150, step: 5, label: 'thickness (px)' })
            .on('change', ({ value }: { value: number }) => {
                document.documentElement.style.setProperty('--band-thickness', `${value}px`)
            })

        const f4 = pane.addFolder({ title: 'Transition' })
        f4.addBinding(c, 'transitionDuration', { min: 0.1, max: 2, step: 0.1, label: 'duration (s)' })
        f4.addBinding(c, 'transitionEase', { options: HIDE_EASE_OPTIONS, label: 'ease' })

        return () => pane.dispose()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return null
}
