"use client"

import { useRef, ElementType, ReactNode, RefObject } from "react"
import { m, useInView, Variants } from "framer-motion"
import { transitions } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface TimelineContentProps {
  as?: ElementType
  animationNum?: number
  /** Se ignora — la animación se dispara por viewport (useInView). Existe por compatibilidad de API. */
  timelineRef?: RefObject<HTMLElement | null>
  customVariants?: Variants
  className?: string
  children: ReactNode
}

const defaultVariants: Variants = {
  // Sin filter: blur animado repinta el bloque entero en cada frame.
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: transitions.base },
}

// Mapa de motion components pre-construidos — definidos fuera del render para no violar react-hooks/static-components.
const motionComponents = {
  div: m.div,
  p: m.p,
  section: m.section,
  article: m.article,
  span: m.span,
  h1: m.h1,
  h2: m.h2,
  h3: m.h3,
  h4: m.h4,
  ul: m.ul,
  li: m.li,
  header: m.header,
  footer: m.footer,
  main: m.main,
  aside: m.aside,
} as const

type SupportedTag = keyof typeof motionComponents

function getMotionTag(tag: ElementType) {
  if (typeof tag === "string" && tag in motionComponents) {
    return motionComponents[tag as SupportedTag]
  }
  return m.div
}

export function TimelineContent({
  as: Tag = "div",
  animationNum = 0,
  customVariants,
  className,
  children,
}: TimelineContentProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref as RefObject<Element>, { once: true, amount: 0.2 })
  const variants = customVariants ?? defaultVariants
  const MotionTag = getMotionTag(Tag)

  /* eslint-disable react-hooks/static-components */
  return (
    <MotionTag
      ref={ref as any /* pre-built from static map, not created during render */}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      custom={animationNum}
      className={cn(className)}
    >
      {children}
    </MotionTag>
  )
}
