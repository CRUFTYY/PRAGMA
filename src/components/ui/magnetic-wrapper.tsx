'use client'

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'

interface MagneticWrapperProps {
    children: React.ReactElement
    strength?: number
}

export function MagneticWrapper({ children, strength = 0.35 }: MagneticWrapperProps) {
    const magneticRef = useRef<HTMLDivElement>(null)
    const reducedMotion = usePrefersReducedMotion()

    useGSAP(() => {
        if (!magneticRef.current || reducedMotion) return

        const xTo = gsap.quickTo(magneticRef.current, 'x', { duration: 1, ease: 'elastic.out(1, 0.3)' })
        const yTo = gsap.quickTo(magneticRef.current, 'y', { duration: 1, ease: 'elastic.out(1, 0.3)' })

        const handleMouseMove = (e: MouseEvent) => {
            if (!magneticRef.current) return
            const { clientX, clientY } = e
            const { height, width, left, top } = magneticRef.current.getBoundingClientRect()

            const x = clientX - (left + width / 2)
            const y = clientY - (top + height / 2)

            xTo(x * strength)
            yTo(y * strength)
        }

        const handleMouseLeave = () => {
            xTo(0)
            yTo(0)
        }

        const currentRef = magneticRef.current
        currentRef.addEventListener('mousemove', handleMouseMove)
        currentRef.addEventListener('mouseleave', handleMouseLeave)

        return () => {
            currentRef.removeEventListener('mousemove', handleMouseMove)
            currentRef.removeEventListener('mouseleave', handleMouseLeave)
        }
    }, [])

    return React.cloneElement(children as React.ReactElement<any>, { ref: magneticRef })
}
