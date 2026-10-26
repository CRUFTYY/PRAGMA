import type { Transition, Variants } from 'framer-motion'

/**
 * Presets de movimiento de toda la app. Ningún componente define duraciones
 * ni springs sueltos: usa estos. Solo se animan opacity y transform.
 *
 * - fast:   microinteracciones (hover, press, chips, tooltips) · 150 ms
 * - base:   paneles, modales, drawers, reveals · 220 ms
 * - exit:   salidas, ~65 % de la entrada
 * - spring: firme, se asienta en <300 ms (sin rebote largo que mantenga frames vivos)
 */
export const EASE_OUT = [0.2, 0, 0, 1] as const

export const transitions = {
    fast: { duration: 0.15, ease: EASE_OUT },
    base: { duration: 0.22, ease: EASE_OUT },
    exit: { duration: 0.14, ease: EASE_OUT },
    spring: { type: 'spring', stiffness: 550, damping: 42, mass: 1, restDelta: 0.5, restSpeed: 10 },
} satisfies Record<string, Transition>

/** Retraso del escalonado: 40 ms y como máximo 8 elementos; el resto entra a la vez. */
export const stagger = (i: number) => Math.min(i, 8) * 0.04

/** Aparición al entrar en pantalla. Solo para unos pocos elementos destacados, nunca para listas. */
export const reveal = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: transitions.base,
} as const

/** Variantes para un grupo corto que aparece escalonado (`custom={index}`). */
export const fadeUpVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...transitions.base, delay: stagger(i) } }),
}

/** Presión de botón: respuesta inmediata al tocar. */
export const press = { whileTap: { scale: 0.97 }, transition: { duration: 0.08 } } as const
