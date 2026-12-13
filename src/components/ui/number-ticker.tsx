'use client'

import { useRef, useEffect, useState, useMemo, useCallback } from 'react'

interface NumberTickerProps {
    value: number
    currency?: 'USD' | 'ARS' | null
    isPrivacy?: boolean
    decimals?: number
    className?: string
    prefix?: string
}

/**
 * Formatea un número con Intl para obtener el string visual final.
 */
function formatValue(value: number, currency?: string | null, decimals = 0, prefix = '') {
    if (currency) {
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        })
        return `${prefix}${formatter.format(value)}`
    }
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    })
    return `${prefix}${formatter.format(value)}`
}

/**
 * Compara dos strings carácter por carácter desde la izquierda.
 * Retorna el índice del primer carácter que difiere.
 * Si son iguales, retorna la longitud del string.
 */
function findFirstDiffIndex(prev: string, next: string): number {
    const maxLen = Math.max(prev.length, next.length)
    for (let i = 0; i < maxLen; i++) {
        if (prev[i] !== next[i]) return i
    }
    return maxLen
}

/**
 * NumberTicker con efecto odómetro parcial.
 * Solo anima los dígitos que realmente cambiaron, 
 * dejando los dígitos estáticos intactos para dar un efecto premium.
 */
export function NumberTicker({ value, currency, isPrivacy, decimals = 0, className, prefix = '' }: NumberTickerProps) {
    const [hasHydrated, setHasHydrated] = useState(false)
    const [displayChars, setDisplayChars] = useState<{ char: string; animating: boolean; key: string }[]>([])
    const prevFormattedRef = useRef<string>('')
    const isFirstRender = useRef(true)
    const animationFrameRef = useRef<number>(0)

    useEffect(() => {
        setHasHydrated(true)
    }, [])

    // El texto final formateado
    const formatted = useMemo(() => {
        return formatValue(value, currency, decimals, prefix)
    }, [value, currency, decimals, prefix])

    // Función para generar los caracteres con estado de animación
    const updateDisplay = useCallback((targetText: string, animate: boolean) => {
        const prevText = prevFormattedRef.current

        if (!animate || !prevText || isFirstRender.current) {
            // Primera vez o sin animación: mostrar directamente
            isFirstRender.current = false
            prevFormattedRef.current = targetText
            setDisplayChars(
                targetText.split('').map((char, i) => ({
                    char,
                    animating: false,
                    key: `${i}-${char}-static`
                }))
            )
            return
        }

        // Encontrar el primer carácter diferente
        const diffIndex = findFirstDiffIndex(prevText, targetText)

        // Si son iguales, no hacer nada
        if (diffIndex >= targetText.length && diffIndex >= prevText.length) {
            return
        }

        prevFormattedRef.current = targetText

        // Generar los caracteres: los de la izquierda (sin cambio) se quedan estáticos,
        // los de la derecha (cambiaron) reciben animación
        const chars = targetText.split('').map((char, i) => {
            const changed = i >= diffIndex
            return {
                char,
                animating: changed,
                // Key único para forzar re-mount y triggear la animación CSS
                key: changed ? `${i}-${char}-${Date.now()}` : `${i}-${char}-static`
            }
        })

        setDisplayChars(chars)

        // Limpiar el estado de animación después de que termine la transición
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current)
        }
        
        const timeout = setTimeout(() => {
            setDisplayChars(prev => prev.map(c => ({ ...c, animating: false })))
        }, 600) // Duración de la animación

        return () => clearTimeout(timeout)
    }, [])

    // Efecto principal: cuando cambia el valor formateado, disparar la comparación
    useEffect(() => {
        if (!hasHydrated || isPrivacy) return
        updateDisplay(formatted, true)
    }, [formatted, hasHydrated, isPrivacy, updateDisplay])

    if (isPrivacy) {
        return (
            <span
                aria-label="Valor oculto por modo privacidad"
                className={`inline-block blur-[6px] opacity-65 select-none pointer-events-none transition-[filter,opacity] duration-200 ${className || ''}`}
                style={{ fontVariantNumeric: 'tabular-nums' }}
            >
                <span aria-hidden="true">{formatted}</span>
            </span>
        )
    }

    if (!hasHydrated || displayChars.length === 0) {
        return (
            <span className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatted}
            </span>
        )
    }

    return (
        <span
            className={className}
            style={{ fontVariantNumeric: 'tabular-nums', display: 'inline-flex' }}
        >
            <span className="sr-only">{formatted}</span>
            <span aria-hidden="true" style={{ display: 'inline-flex' }}>
            {displayChars.map((item) => {
                const isDigit = /\d/.test(item.char)
                
                if (!item.animating || !isDigit) {
                    // Carácter estático (no cambió, o es un separador/símbolo)
                    return (
                        <span
                            key={item.key}
                            style={{ display: 'inline-block' }}
                        >
                            {item.char}
                        </span>
                    )
                }

                // Dígito animado: efecto de entrada desde abajo con fade
                return (
                    <span
                        key={item.key}
                        style={{
                            display: 'inline-block',
                            animation: 'digit-roll-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                        }}
                    >
                        {item.char}
                    </span>
                )
            })}
            </span>
        </span>
    )
}
