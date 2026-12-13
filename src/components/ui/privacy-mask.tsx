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
            <span className={`privacy-hidden-value filter blur-[5px] opacity-65 select-none transition-opacity duration-200 ${className}`}>
                {value}
            </span>
        )
    }

    return (
        <span className={`privacy-hidden-value filter blur-[4px] opacity-60 select-none ${className}`}>
            {value}
        </span>
    )
}
