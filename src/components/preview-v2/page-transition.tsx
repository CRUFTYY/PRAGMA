'use client'

import { type ComponentProps, type MouseEvent } from 'react'
import Link from 'next/link'
import { usePageTransition } from '@/components/page-transition-provider'
import { smoothScrollToId } from './smooth-scroll'

export { usePageTransition as usePreviewTransition }

type PreviewLinkProps = ComponentProps<typeof Link>

/**
 * Wrapper de enlace para preview-v2: delega cambios de ruta a la cortina global
 * (`PageTransitionProvider`) y resuelve anclas `#hash` con scroll suave en pantalla.
 */
export function PreviewLink({ href, onClick, ...rest }: PreviewLinkProps) {
    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return

        const targetHref =
            typeof href === 'string'
                ? href
                : `${href.pathname ?? ''}${href.search ?? ''}${href.hash ?? ''}`

        if (targetHref.startsWith('#')) {
            e.preventDefault()
            smoothScrollToId(targetHref.slice(1))
        }
    }

    return <Link href={href} onClick={handleClick} {...rest} />
}
