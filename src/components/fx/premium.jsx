import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { cn } from "@/lib/utils"

const ease = [0.76, 0, 0.24, 1]

/*
  Inertia scrolling on desktop only (mouse or trackpad, wide screen): wheel
  scrolling glides and in-page links ease to their section. Phones and tablets
  keep their own fast native scrolling. Skipped for reduced motion.
*/
const DESKTOP = "(pointer: fine) and (min-width: 1024px)"

export function useSmoothScroll() {
  const reduce = useReducedMotion()
  const [desktop, setDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia(DESKTOP).matches)

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP)
    const update = () => setDesktop(mq.matches)
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    // touch / small screens: native scrolling, quick jump for in-page links
    if (reduce || !desktop) {
      document.documentElement.style.scrollBehavior = "auto"
      const onClick = (e) => {
        const a = e.target.closest?.('a[href^="#"]')
        if (!a || e.defaultPrevented) return
        const id = a.getAttribute("href")
        const el = id === "#top" ? null : (id === "#contact" && document.querySelector("#contact-form")) || document.querySelector(id)
        if (id !== "#top" && !el) return
        e.preventDefault()
        const margin = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 64 : 0
        const y = el ? el.getBoundingClientRect().top + window.scrollY - margin : 0
        window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" })
        setTimeout(() => window.dispatchEvent(new CustomEvent("section:arrive", { detail: id })), reduce ? 0 : 700)
        history.replaceState(null, "", id)
      }
      document.addEventListener("click", onClick)
      return () => {
        document.removeEventListener("click", onClick)
        document.documentElement.style.scrollBehavior = ""
      }
    }

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: true })
    // Every in-page link (#section) glides there with a long eased scroll.
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]')
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return
      const id = a.getAttribute("href")
      // "Let's talk" links land on the form itself, not the section heading
      const el = id === "#top" ? 0 : (id === "#contact" && document.querySelector("#contact-form")) || document.querySelector(id)
      if (el === null) return
      e.preventDefault()
      // sections carry scroll-margin-top for the fixed header, which Lenis already respects
      // ease in-out: speeds up, then settles crisply (no long creeping tail at the end)
      lenis.scrollTo(el, {
        offset: 0,
        duration: 1.2,
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
        onComplete: () => window.dispatchEvent(new CustomEvent("section:arrive", { detail: id })),
      })
      history.replaceState(null, "", id)
    }
    document.addEventListener("click", onClick)
    window.__lenis = lenis
    if (document.body.style.overflow === "hidden") lenis.stop() // preloader still up
    return () => {
      document.removeEventListener("click", onClick)
      lenis.destroy()
      window.__lenis = undefined
    }
  }, [reduce, desktop])
}

export const lockScroll = (on) => {
  document.body.style.overflow = on ? "hidden" : ""
  if (on) window.__lenis?.stop()
  else window.__lenis?.start()
}

/* Loading screen: counts to 100, then wipes upward. */
export function Preloader({ onDone }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? 100 : 0)
  const [show, setShow] = useState(!reduce)

  useEffect(() => {
    if (reduce) {
      onDone?.()
      return
    }
    lockScroll(true)
    let raf
    const start = performance.now()
    const dur = 1700
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur)
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else
        setTimeout(() => {
          setShow(false)
          lockScroll(false)
          onDone?.()
        }, 250)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-white sm:p-10"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.9, ease }}
          aria-hidden="true"
        >
          <div className="flex items-center justify-between text-sm text-white/60">
            <img src="/logo.png" alt="" className="h-9 w-auto" />
            <span>Dhaka · UK · Ghana</span>
          </div>
          <div className="flex items-end justify-between gap-6">
            <p className="max-w-xs text-sm text-white/60">Software built around the way your business runs.</p>
            <span className="text-[22vw] leading-[0.8] font-bold tracking-[-0.06em] tabular-nums sm:text-[14vw]">
              {n}
            </span>
          </div>
          <span className="absolute inset-x-0 bottom-0 h-1 origin-left bg-cobalt-bright" style={{ transform: `scaleX(${n / 100})` }} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* Text that rolls up to a copy of itself on hover (use inside a `group` element). */
export function RollText({ children, className }) {
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <span className="block transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0"
      >
        {children}
      </span>
    </span>
  )
}

/* Pill button with a fill that rises from the bottom and rolling label. */
export function PillButton({ href, children, variant = "dark", className, ...props }) {
  const base =
    variant === "dark"
      ? "bg-ink text-white"
      : variant === "blue"
        ? "bg-cobalt-bright text-white"
        : "bg-white text-ink ring-1 ring-black/10"
  const fill = variant === "light" ? "bg-ink" : variant === "blue" ? "bg-ink" : "bg-cobalt-bright"
  return (
    <a
      href={href}
      className={cn(
        "group relative inline-flex h-13 items-center gap-3 overflow-hidden rounded-full px-7 text-[0.95rem] font-semibold transition-colors duration-500",
        base,
        variant === "light" && "hover:text-white",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0",
          fill
        )}
      />
      <RollText className="relative">{children}</RollText>
      <span className="relative grid size-6 place-items-center rounded-full bg-current/15 text-[0.7rem] transition-transform duration-500 group-hover:rotate-[-45deg]">
        →
      </span>
    </a>
  )
}
