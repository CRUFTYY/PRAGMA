'use client'

import { LazyMotion, MotionConfig } from 'framer-motion'
import { usePerfLiteConfig } from '@/hooks/use-perf-lite'
import { transitions } from '@/lib/motion'
import { PageTransitionProvider } from '@/components/page-transition-provider'

const loadFeatures = () => import('@/lib/motion-features').then((mod) => mod.default)

// - LazyMotion: los componentes usan `m` y las features llegan en un chunk diferido.
//   (`motion` está prohibido por lint; Reorder lo usa internamente y es la excepción.)
// - reducedMotion="user": respeta "Reducir movimiento" del sistema.
// - Modo ligero: "always" (sin transforms ni layout; quedan fundidos de opacidad cortos).
export default function Providers({ children }: { children: React.ReactNode }) {
    const lite = usePerfLiteConfig()
    return (
        <LazyMotion features={loadFeatures}>
            <MotionConfig reducedMotion={lite ? 'always' : 'user'} transition={lite ? transitions.fast : transitions.base}>
                <PageTransitionProvider>{children}</PageTransitionProvider>
            </MotionConfig>
        </LazyMotion>
    )
}
