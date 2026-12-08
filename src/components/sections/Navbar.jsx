import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { nav } from "@/data/site"
import { cn } from "@/lib/utils"
import { ease } from "@/components/fx"
import { RollText, lockScroll } from "@/components/fx/premium"

export function Logo({ className, imgClassName }) {
  return (
    <a href="#top" className={cn("flex items-center", className)} aria-label="Ambala IT home">
      <img src="/logo.png" alt="Ambala IT" width="1000" height="413" className={cn("h-8 w-auto sm:h-9", imgClassName)} />
    </a>
  )
}

export default function Navbar({ ready = true }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    return () => lockScroll(false)
  }, [open])

  return (
    <motion.header
      initial={{ y: -70 }}
      animate={ready ? { y: 0 } : {}}
      transition={{ duration: 0.8, ease }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500",
        scrolled || open ? "frosted shadow-[0_1px_0_rgb(0_0_0/0.08)]" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-10">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="group text-[0.85rem] font-medium text-ink/75 hover:text-ink">
              <RollText>{item.label}</RollText>
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          className="group relative hidden overflow-hidden rounded-full bg-ink px-5 py-2 text-[0.8rem] font-semibold text-white md:inline-block"
        >
          <span className="absolute inset-0 translate-y-full rounded-full bg-cobalt-bright transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0" />
          <RollText className="relative">Let’s talk</RollText>
        </a>

        <button
          type="button"
          className="relative grid size-11 place-items-center md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={cn("absolute h-[1.5px] w-5 bg-ink transition-transform duration-300", open ? "rotate-45" : "-translate-y-[4px]")} />
          <span className={cn("absolute h-[1.5px] w-5 bg-ink transition-transform duration-300", open ? "-rotate-45" : "translate-y-[4px]")} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "100dvh" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.5, ease }}
            className="overflow-hidden bg-white md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col px-8 pt-6">
              {[...nav, { label: "Start a project", href: "#contact" }].map((item, i) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
                  className="py-3 text-[1.75rem] font-bold tracking-tight text-ink"
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
