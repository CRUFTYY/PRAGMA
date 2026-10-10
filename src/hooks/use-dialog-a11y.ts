'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'

const FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Gives a hand-built modal the behaviour a native dialog has:
 * Escape closes it, Tab stays inside, focus moves in on open and returns to
 * the trigger on close, and the page behind stops scrolling.
 *
 * Usage: const ref = useDialogA11y<HTMLDivElement>(isOpen, onClose)
 *        <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="…">
 */
export function useDialogA11y<T extends HTMLElement>(open: boolean, onClose: () => void) {
    const ref = useRef<T>(null)
    const onCloseRef = useRef(onClose)
    useLayoutEffect(() => { onCloseRef.current = onClose })

    useEffect(() => {
        if (!open) return
        const node = ref.current
        const previouslyFocused = document.activeElement as HTMLElement | null

        // Move focus inside (first field/button, else the dialog itself)
        const focusFirst = () => {
            const el = ref.current
            if (!el) return
            if (el.contains(document.activeElement)) return
            const first = el.querySelector<HTMLElement>('[autofocus]') ?? el.querySelector<HTMLElement>(FOCUSABLE)
            if (first) first.focus({ preventScroll: true })
            else {
                if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
                el.focus({ preventScroll: true })
            }
        }
        const raf = requestAnimationFrame(focusFirst)

        const onKeyDown = (e: KeyboardEvent) => {
            const el = ref.current
            if (!el) return
            if (e.key === 'Escape') {
                e.stopPropagation()
                onCloseRef.current()
                return
            }
            if (e.key !== 'Tab') return
            const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(i => i.offsetParent !== null || i === document.activeElement)
            if (items.length === 0) { e.preventDefault(); return }
            const first = items[0]
            const last = items[items.length - 1]
            if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
                e.preventDefault(); last.focus()
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault(); first.focus()
            }
        }
        document.addEventListener('keydown', onKeyDown)

        const { overflow, paddingRight } = document.body.style
        const scrollbar = window.innerWidth - document.documentElement.clientWidth
        document.body.style.overflow = 'hidden'
        if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

        return () => {
            cancelAnimationFrame(raf)
            document.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = overflow
            document.body.style.paddingRight = paddingRight
            if (previouslyFocused && document.contains(previouslyFocused) && !node?.contains(previouslyFocused)) {
                previouslyFocused.focus({ preventScroll: true })
            }
        }
    }, [open])

    return ref
}
