'use client'

import type { HTMLAttributes, ReactNode } from 'react'

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode
}

/**
 * Superficie oscura arquitectónica para tarjetas editoriales y contenedores de datos.
 */
export function SpotlightCard({ children, className = '', ...rest }: SpotlightCardProps) {
    return (
        <div className={`pv2-card-sculptural min-w-0 ${className}`} {...rest}>
            {children}
        </div>
    )
}
