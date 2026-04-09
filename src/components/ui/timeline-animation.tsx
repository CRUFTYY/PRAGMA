"use client"

import { useRef, ElementType, ReactNode, RefObject } from "react"
import { motion, useInView, Variants } from "framer-motion"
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
  hidden: { opacity: 0, y: 20, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5 } },
}

// Mapa de motion components pre-construidos — definidos fuera del render para no violar react-hooks/static-components.
const motionComponents = {
  div: motion.div,
  p: motion.p,
  section: motion.section,
  article: motion.article,
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  ul: motion.ul,
  li: motion.li,
  header: motion.header,
  footer: motion.footer,
  main: motion.main,
  aside: motion.aside,
} as const

type SupportedTag = keyof typeof motionComponents

function getMotionTag(tag: ElementType) {
  if (typeof tag === "string" && tag in motionComponents) {
    return motionComponents[tag as SupportedTag]
  }
  return motion.div
}

export function TimelineContent({
  as: Tag = "div",
  animationNum = 0,
  customVariants,
  className,
  children,
}: TimelineContentProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref as RefObject<Element>, { once: false, margin: "-5% 0px" })
  const variants = customVariants ?? defaultVariants
  const MotionTag = getMotionTag(Tag)

  /* eslint-disable react-hooks/static-components, @typescript-eslint/no-explicit-any */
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
