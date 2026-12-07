import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

const ease = [0.76, 0, 0.24, 1]

/* Lines that rise out of a mask when scrolled into view. */
export function MaskLines({ lines, className, lineClassName, delay = 0, as = "h2" }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <span className="sr-only">{lines.map((l) => (typeof l === "string" ? l : l.text)).join(" ")}</span>
      <span aria-hidden="true">
        {lines.map((l, i) => {
          const text = typeof l === "string" ? l : l.text
          const accent = typeof l === "object" && l.accent
          const muted = typeof l === "object" && l.muted
          return (
            <span key={i} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className={cn("block", accent && "text-gradient", muted && "opacity-40", lineClassName)}
                variants={{
                  hidden: { y: "115%", rotate: 3 },
                  show: { y: 0, rotate: 0, transition: { duration: 1.1, delay: delay + i * 0.09, ease } },
                }}
              >
                {text}
              </motion.span>
            </span>
          )
        })}
      </span>
    </Tag>
  )
}

/* "(01) Label ——————— intro" header used at the top of every section. */
export function SectionHead({ index, label, lines, intro, dark = false, className, align = "split" }) {
  const reduce = useReducedMotion()
  return (
    <div className={className}>
      <div className={cn("flex items-center gap-4 text-[0.8rem] font-medium", dark ? "text-white/55" : "text-ink/50")}>
        <span className="tabular-nums">({String(index).padStart(2, "0")})</span>
        <span className="tracking-wide uppercase">{label}</span>
        <motion.span
          className={cn("h-px flex-1 origin-left", dark ? "bg-white/15" : "bg-ink/12")}
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease }}
        />
      </div>
      <div className={cn("mt-10 grid gap-8", align === "split" && "lg:grid-cols-[1fr_minmax(0,22rem)] lg:items-end")}>
        <MaskLines
          lines={lines}
          className={cn(
            "text-[13vw] leading-[0.92] tracking-[-0.055em] sm:text-[9vw] lg:text-[7.2rem]",
            dark && "text-white"
          )}
        />
        {intro && (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn("max-w-sm pb-3 text-[1.05rem] leading-snug", dark ? "text-white/65" : "text-ink/60")}
          >
            {intro}
          </motion.p>
        )}
      </div>
    </div>
  )
}
