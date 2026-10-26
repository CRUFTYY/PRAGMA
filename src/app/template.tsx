'use client'

import { useEffect } from 'react'

// La primera carga se pinta tal cual: el contenido (y el LCP) es visible
// desde el primer frame. Las navegaciones posteriores entran con un fundido
// de opacidad de 150 ms en CSS (.page-enter), que el modo ligero desactiva.
let hydrated = false

export default function Template({ children }: { children: React.ReactNode }) {
    const animate = hydrated
    useEffect(() => {
        hydrated = true
    }, [])

    return <div className={animate ? 'page-enter' : undefined}>{children}</div>
}
