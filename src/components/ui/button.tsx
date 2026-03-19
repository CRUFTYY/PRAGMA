import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
    [
        "inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium",
        "transition-all duration-[var(--transition-base)]",
        "active:scale-[0.98] active:transition-transform",
        "focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[var(--btn-bg-disabled)] disabled:text-[var(--btn-text-disabled)] disabled:border-[var(--btn-border-disabled)]",
    ].join(" "),
    {
        variants: {
            variant: {
                default:
                    "bg-primary text-primary-foreground border border-transparent hover:bg-primary/90 hover:shadow-[var(--btn-shadow-hover)]",
                destructive:
                    "bg-destructive text-destructive-foreground border border-transparent hover:bg-destructive/90 hover:shadow-[var(--btn-shadow-hover)]",
                outline:
                    "border border-[var(--btn-border-default)] bg-background hover:bg-[var(--btn-bg-hover)] hover:border-[var(--btn-border-hover)] hover:text-accent-foreground hover:shadow-[var(--btn-shadow-hover)]",
                secondary:
                    "bg-secondary text-secondary-foreground border border-transparent hover:bg-secondary/80 hover:shadow-[var(--btn-shadow-hover)]",
                ghost:
                    "border border-transparent hover:bg-[var(--btn-bg-hover)] hover:border-[var(--btn-border-hover)] hover:text-accent-foreground",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "h-10 px-6 py-2.5 text-sm",
                sm: "h-9 rounded-md px-5 py-2 text-xs",
                lg: "h-11 rounded-md px-8 py-3 text-base",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"
        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button, buttonVariants }
