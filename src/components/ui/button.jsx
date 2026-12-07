import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[0.95rem] font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cobalt-bright [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-cobalt-bright text-white hover:bg-[#d41d23] active:scale-[0.98] transition-all",
        dark: "bg-ink text-white hover:bg-black active:scale-[0.98] transition-all",
        outline: "border border-cobalt-bright text-cobalt-bright hover:bg-cobalt-bright hover:text-white transition-all",
        light: "bg-white/90 text-ink backdrop-blur hover:bg-white transition-all",
        ghost: "text-ink hover:bg-black/5",
        link: "text-cobalt hover:underline underline-offset-4 rounded-none px-0 h-auto",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-sm",
        lg: "h-12 px-7 text-[1.0625rem]",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
