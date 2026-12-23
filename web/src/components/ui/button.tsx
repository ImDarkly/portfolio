import type { ComponentProps } from "react"

import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center border border-border bg-background bg-clip-padding text-xs font-medium whitespace-nowrap transition-all outline-none select-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 dark:border-white/40 dark:bg-input/30 dark:hover:bg-input/50",
  {
    variants: {
      size: {
        xs: "h-6 px-2",
        icon: "size-8",
      },
    },
  }
)

function Button({
  className,
  size,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
