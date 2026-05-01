import React from 'react'
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
} from '@/components/ui/empty'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className
}: EmptyStateProps) {
  return (
    <Empty className={cn("border border-dashed border-white/10 bg-zinc-950/50", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="bg-zinc-900 border border-white/5 shadow-xl">
          <Icon className="w-6 h-6 text-zinc-400" />
        </EmptyMedia>
        <EmptyTitle className="mt-2 text-zinc-100">{title}</EmptyTitle>
        <EmptyDescription className="text-zinc-500 max-w-sm mx-auto">
          {description}
        </EmptyDescription>
      </EmptyHeader>

      {(actionLabel && (onAction || actionHref)) && (
        <EmptyContent className="mt-2">
          {actionHref ? (
            <Link href={actionHref}>
              <Button variant="outline" className="bg-zinc-900 border-white/10 hover:bg-zinc-800 text-zinc-300 transition-colors">
                {actionLabel}
              </Button>
            </Link>
          ) : (
            <Button variant="outline" onClick={onAction} className="bg-zinc-900 border-white/10 hover:bg-zinc-800 text-zinc-300 transition-colors">
              {actionLabel}
            </Button>
          )}
        </EmptyContent>
      )}
    </Empty>
  )
}
