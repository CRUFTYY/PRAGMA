'use client'

import { useRef, useEffect, useState } from 'react'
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

    if (!hasHydrated) {
        if (currency) {
            const formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            })
            return <span ref={nodeRef} className={className}>{prefix}{formatter.format(value)}</span>
        }
        return <span ref={nodeRef} className={className}>{prefix}{value.toFixed(decimals)}</span>
    }

    return <span ref={nodeRef} className={className}>0</span>
}
