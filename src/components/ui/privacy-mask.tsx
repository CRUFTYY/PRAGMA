'use client'

import { usePrices } from '@/context/price-context'

interface PrivacyMaskProps {
    value: string | number | React.ReactNode
    className?: string
    blur?: boolean
}

export function PrivacyMask({ value, className = '', blur = true }: PrivacyMaskProps) {
    const { privacyMode } = usePrices()

    if (!privacyMode) {
        return <span className={className}>{value}</span>
    }

    if (blur) {
        return (
            <span className={`privacy-hidden-value filter blur-sm select-none transition-all duration-300 ${className}`}>
                {value}
            </span>
        )
    }

    return (
        <span className={`font-mono tracking-widest select-none ${className}`}>
            ****
        </span>
    )
}
