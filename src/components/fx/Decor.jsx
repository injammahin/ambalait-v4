import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"

/* Glossy sphere drawn in CSS: matches the hero's 3D shapes without a canvas. */
const FINISH = {
  red: "radial-gradient(circle at 32% 28%, #ffffff 0%, #ffb3ad 6%, #f0353a 26%, #c4141a 62%, #6d070b 100%)",
  ink: "radial-gradient(circle at 32% 28%, #ffffff 0%, #8a8fa3 5%, #2a2d3c 30%, #0d0f1a 70%, #000 100%)",
  white: "radial-gradient(circle at 32% 28%, #ffffff 0%, #ffffff 25%, #e6e7ec 62%, #b9bcc7 100%)",
}
const GLOW = {
  red: "0 40px 70px -25px rgb(235 35 38 / 0.55)",
  ink: "0 40px 70px -25px rgb(13 15 26 / 0.55)",
  white: "0 40px 70px -25px rgb(13 15 26 / 0.25)",
}

export function Orb({ color = "red", size = 80, className, speed = 80, delay = 0 }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed])
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 90])
  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={reduce ? undefined : { y, rotate }}
      className={cn("pointer-events-none absolute", className)}
    >
      <motion.div
        initial={reduce ? false : { scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 120, damping: 14, delay }}
        className="animate-[float_6s_ease-in-out_infinite] rounded-full"
        style={{ width: size, height: size, background: FINISH[color], boxShadow: GLOW[color], animationDelay: `${delay}s` }}
      />
    </motion.div>
  )
}

/* Glossy pill / capsule, same finish. */
export function Pill({ color = "ink", w = 120, h = 46, className, speed = 60, angle = -25 }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed])
  const rotate = useTransform(scrollYProgress, [0, 1], [angle, angle + 40])
  return (
    <motion.div ref={ref} aria-hidden="true" style={reduce ? { rotate: angle } : { y, rotate }} className={cn("pointer-events-none absolute", className)}>
      <div className="rounded-full" style={{ width: w, height: h, background: FINISH[color].replace("circle at 32% 28%", "ellipse at 30% 25%"), boxShadow: GLOW[color] }} />
    </motion.div>
  )
}

/* Two crossing bands of scrolling text, driven by page scroll. */
export function Ribbons({ top, bottom }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"])
  const x2 = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"])

  const band = (words, x, cls, rot) => (
    <div className={cn("absolute inset-x-[-5%] py-5 sm:py-6", cls)} style={{ rotate: `${rot}deg` }}>
      <motion.div style={reduce ? undefined : { x }} className="flex w-max items-center gap-10 whitespace-nowrap">
        {Array.from({ length: 6 }).flatMap((_, k) =>
          words.map((w, i) => (
            <span key={`${k}-${i}`} className="flex items-center gap-10 text-3xl font-bold tracking-[-0.04em] uppercase sm:text-5xl">
              {w}
              <span className="text-2xl opacity-70">✦</span>
            </span>
          ))
        )}
      </motion.div>
    </div>
  )

  return (
    <div ref={ref} aria-hidden="true" className="relative z-20 h-48 overflow-hidden sm:h-64">
      <div className="absolute inset-0 flex items-center">
        {band(bottom, x2, "bg-ink text-white shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)]", 3)}
        {band(top, x1, "bg-cobalt-bright text-white shadow-[0_30px_60px_-30px_rgb(235_35_38/0.6)]", -3)}
      </div>
    </div>
  )
}
