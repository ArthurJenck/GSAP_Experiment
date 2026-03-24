import './globals.css'
import { TransitionProvider } from '@/context/TransitionContext'
import DiagonalBands from '@/components/DiagonalBands'
import { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="fr">
            <body>
                <TransitionProvider>
                    <DiagonalBands />
                    {children}
                </TransitionProvider>
            </body>
        </html>
    )
}
