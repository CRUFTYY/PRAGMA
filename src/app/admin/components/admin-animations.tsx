'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'

interface AdminAnimationsProps {
    /** Selector CSS de los elementos a animar */
    selector: string
    animation?: {
        y?: number
        opacity?: number
        duration?: number
        stagger?: number
        ease?: string
        scale?: number
        delay?: number
    }
}

export function AdminAnimations({ selector, animation = {} }: AdminAnimationsProps) {
    useEffect(() => {
        const {
            y = 20,
            opacity = 0,
            duration = 0.6,
            stagger = 0.05,
            ease = 'power2.out',
            scale,
            delay = 0,
        } = animation

        const targets = document.querySelectorAll(selector)
        if (targets.length === 0) return

        const tweenVars: gsap.TweenVars = { y, opacity, duration, stagger, ease, delay, clearProps: 'all' }
        if (scale !== undefined) tweenVars.scale = scale

        const ctx = gsap.context(() => {
            gsap.from(selector, tweenVars)
        })

        return () => ctx.revert()
    }, [selector]) // eslint-disable-line react-hooks/exhaustive-deps

    return null
}
