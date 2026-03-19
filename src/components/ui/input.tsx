import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, error, ...props }, ref) => {
        return (
            <input
                type={type}
                data-error={error || undefined}
                className={cn(
                    "flex h-[var(--input-height)] w-full rounded-md",
                    "border border-[var(--input-border-default)] bg-[var(--input-bg-default)]",
                    "px-3 py-2 text-sm",
                    "transition-[border-color,box-shadow,background-color] duration-[var(--transition-base)]",
                    "hover:border-[var(--input-border-hover)] hover:bg-[var(--input-bg-hover)]",
                    "focus-visible:outline-none focus-visible:border-[var(--input-border-focus)] focus-visible:shadow-[var(--input-focus-ring)]",
                    "data-[error]:border-[var(--input-border-error)] data-[error]:shadow-[var(--input-error-ring)]",
                    "file:border-0 file:bg-transparent file:text-sm file:font-medium",
                    "placeholder:text-muted-foreground",
                    "disabled:cursor-not-allowed disabled:bg-[var(--input-bg-disabled)] disabled:text-[var(--input-text-disabled)] disabled:border-[var(--btn-border-disabled)]",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Input.displayName = "Input"

export { Input }
