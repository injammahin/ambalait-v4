import { useEffect, useRef, useState } from "react"
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"

export const ease = [0.22, 1, 0.36, 1]

/* Thin progress bar along the top edge */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-cobalt-bright"
    />
  )
}

/* Fade and rise when scrolled into view */
export function Reveal({ children, delay = 0, y = 36, className, as = "div" }) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </Comp>
  )
}

/* Image that drifts inside its frame as the page scrolls */
export function ParallaxImage({ src, alt = "", className, imgClassName, strength = 12, priority = false }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`])
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={reduce ? undefined : { y, scale: 1 + strength / 50 }}
        className={cn("absolute inset-0 size-full object-cover", imgClassName)}
      />
    </div>
  )
}

/* Number that counts up when visible */
export function Counter({ to, suffix = "", duration = 2, className }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const [val, setVal] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView || reduce) return
    const c = animate(0, to, { duration, ease, onUpdate: (v) => setVal(Math.round(v)) })
    return () => c.stop()
  }, [inView, to, duration, reduce])
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {val}
      {suffix}
    </span>
  )
}

/* Paragraph whose words light up as you scroll past */
export function ScrollText({ text, className, highlight = [] }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] })
  const words = text.split(" ")
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word
            key={i}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
            accent={highlight.some((h) => w.toLowerCase().startsWith(h))}
          >
            {w}
          </Word>
        ))}
      </span>
    </p>
  )
}

function Word({ children, progress, range, accent }) {
  const opacity = useTransform(progress, range, [0.15, 1])
  return (
    <motion.span style={{ opacity }} className={cn("mr-[0.22em] inline-block", accent && "text-gradient")}>
      {children}
    </motion.span>
  )
}
