import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-32 w-full rounded-xl border border-transparent bg-mist px-4 py-3 text-base text-ink placeholder:text-slate-ink/70 transition-colors focus-visible:border-cobalt-bright focus-visible:bg-white focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cobalt-bright/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15 disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
