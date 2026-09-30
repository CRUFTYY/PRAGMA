'use client'

import { MotionConfig } from 'framer-motion'

export default function Providers({ children }: { children: React.ReactNode }) {
    // reducedMotion="user": framer-motion respeta la preferencia "reducir movimiento" del sistema.
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
