'use client'

import { MotionConfig } from 'framer-motion'

// reducedMotion="user": every framer-motion animation in the app honours the
// OS "Reduce motion" setting (transforms are skipped, opacity still fades).
export default function Providers({ children }: { children: React.ReactNode }) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
