'use client'

import { useRef, useEffect, useState, useMemo } from 'react'
import { gsap } from 'gsap'

interface NumberTickerProps {
    value: number
    currency?: 'USD' | 'ARS' | null
    isPrivacy?: boolean
    decimals?: number
    className?: string
    prefix?: string
}

export function NumberTicker({ value, currency, isPrivacy, decimals = 0, className, prefix = '' }: NumberTickerProps) {
    const nodeRef = useRef<HTMLSpanElement>(null)
    const [hasHydrated, setHasHydrated] = useState(false)

    useEffect(() => {
        setHasHydrated(true)
    }, [])

    // Pre-compute the final formatted string to reserve layout space
    const finalText = useMemo(() => {
        if (currency) {
            const formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency,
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
    }, [value, currency, decimals, prefix])

    useEffect(() => {
        if (!hasHydrated || isPrivacy) return

        const node = nodeRef.current
        if (!node) return

        const obj = { val: 0 }

        gsap.to(obj, {
            val: value,
            duration: 1.5,
            ease: "expo.out",
            onUpdate: () => {
                if (!node) return
                if (currency) {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: currency,
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                    })
                    node.innerText = `${prefix}${formatter.format(obj.val)}`
                } else {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'decimal',
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                    })
                    node.innerText = `${prefix}${formatter.format(obj.val)}`
                }
            }
        })
    }, [value, currency, isPrivacy, decimals, hasHydrated, prefix])

    if (isPrivacy) {
        return <span className={className}>••••••</span>
    }

    // Render a wrapper that reserves the final width, with the animated value on top
    return (
        <span className="relative inline-block" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {/* Invisible spacer: always shows final value to hold width */}
            <span aria-hidden="true" className={className} style={{ visibility: 'hidden' }}>
                {finalText}
            </span>
            {/* Visible animated value overlaid on top */}
            <span
                ref={nodeRef}
                className={`${className || ''} absolute inset-0`}
            >
                {hasHydrated ? '0' : finalText}
            </span>
        </span>
    )
}

