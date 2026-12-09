import type { ReactNode } from 'react'

interface CinematicArtCurtainProps {
    children: ReactNode
    className?: string
}

/**
 * Contenedor editorial visible de inmediato, sin ocultamiento ni fade-on-scroll.
 */
export function CinematicArtCurtain({ children, className = '' }: CinematicArtCurtainProps) {
    return (
        <div className={`relative overflow-hidden ${className}`}>
            {children}
        </div>
    )
}
