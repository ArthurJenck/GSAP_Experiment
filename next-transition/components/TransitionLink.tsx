'use client'

import { useTransitionContext } from '@/context/TransitionContext'

interface TransitionLinkProps {
    href: string
    children: React.ReactNode
    className?: string
}

export default function TransitionLink({ href, children, className }: TransitionLinkProps) {
    const { transitionTo } = useTransitionContext()

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault()
        transitionTo(href)
    }

    return (
        <a href={href} onClick={handleClick} className={className}>
            {children}
        </a>
    )
}
