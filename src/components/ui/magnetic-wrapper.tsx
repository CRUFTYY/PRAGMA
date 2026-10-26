'use client'

import React, { useRef, useEffect } from 'react'

interface MagneticWrapperProps {
    children: React.ReactElement
    strength?: number
}

/**
 * Pulls its child gently toward the cursor. Transform-only, one rAF per frame,
 * bounding box cached on enter (no layout reads while moving). Disabled for
 * touch input, for users who ask the OS to reduce motion and in lite mode.
 */
export function MagneticWrapper({ children, strength = 0.35 }: MagneticWrapperProps) {
    const magneticRef = useRef<HTMLSpanElement>(null)

    useEffect(() => {
        const el = magneticRef.current
        if (!el) return
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        // Efecto que sigue al cursor: fuera en modo ligero
        if (document.documentElement.dataset.perf === 'lite') return

        let rect: DOMRect | null = null
        let frame = 0
        let targetX = 0
        let targetY = 0

        const apply = () => {
            frame = 0
            el.style.transform = targetX || targetY ? `translate3d(${targetX}px, ${targetY}px, 0)` : ''
        }
        const schedule = () => { if (!frame) frame = requestAnimationFrame(apply) }

        const onEnter = () => {
            rect = el.getBoundingClientRect()
            el.style.transition = 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
        }
        const onMove = (e: MouseEvent) => {
            if (!rect) rect = el.getBoundingClientRect()
            targetX = (e.clientX - (rect.left + rect.width / 2)) * strength
            targetY = (e.clientY - (rect.top + rect.height / 2)) * strength
            schedule()
        }
        const onLeave = () => {
            rect = null
            el.style.transition = 'transform 260ms cubic-bezier(0.2, 0, 0, 1)'
            targetX = 0
            targetY = 0
            schedule()
        }

        el.addEventListener('mouseenter', onEnter)
        el.addEventListener('mousemove', onMove)
        el.addEventListener('mouseleave', onLeave)
        return () => {
            if (frame) cancelAnimationFrame(frame)
            el.removeEventListener('mouseenter', onEnter)
            el.removeEventListener('mousemove', onMove)
            el.removeEventListener('mouseleave', onLeave)
        }
    }, [strength])

    return <span ref={magneticRef} className="inline-block">{children}</span>
}
