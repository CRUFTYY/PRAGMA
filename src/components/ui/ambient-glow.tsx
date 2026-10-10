import { cn } from '@/lib/utils'

const TONES = {
    /** Verde de marca: tono por defecto de las páginas públicas */
    brand: 'rgb(16 185 129 / 0.09)',
    /** Rojo: páginas de riesgo o estrés (calculadora de riesgo, simulador) */
    danger: 'rgb(239 68 68 / 0.08)',
} as const

const PLACEMENTS = {
    'top-right': 'top-0 right-[10%] -translate-y-1/4',
    'top-left': 'top-0 left-[10%] -translate-y-1/4',
    'top-center': 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/3',
    'bottom-left': 'bottom-0 left-0 -translate-x-1/4 translate-y-1/4',
    'bottom-right': 'bottom-0 right-0 translate-x-1/4 translate-y-1/4',
    center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
} as const

interface AmbientGlowProps {
    tone?: keyof typeof TONES
    placement?: keyof typeof PLACEMENTS
    /** Diámetro en px */
    size?: number
    className?: string
}

/**
 * Luz ambiental decorativa detrás del contenido.
 * Usa un radial-gradient en vez de `blur()`: mismo resultado visual sin filtros
 * que repinten áreas grandes, así que no hace falta ocultarla en modo perf-lite.
 * El contenedor padre necesita `relative`; el layout de marketing recorta el desborde (overflow-x-clip).
 */
export function AmbientGlow({ tone = 'brand', placement = 'top-right', size = 640, className }: AmbientGlowProps) {
    return (
        <div
            aria-hidden="true"
            className={cn('absolute pointer-events-none rounded-full', PLACEMENTS[placement], className)}
            style={{
                width: size,
                height: size,
                background: `radial-gradient(closest-side, ${TONES[tone]}, transparent)`,
            }}
        />
    )
}
