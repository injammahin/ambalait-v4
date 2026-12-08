import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons"
import { services } from "@/data/site"
import { ease } from "@/components/fx"
import { PillButton, RollText, lockScroll } from "@/components/fx/premium"
import { SectionHead } from "@/components/fx/Section"
import { cn } from "@/lib/utils"
import CodeWindow from "@/components/fx/CodeWindow"


function Card({ s, i, onOpen }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  // the two columns drift at different speeds
  const y = useTransform(scrollYProgress, [0, 1], i % 2 ? [60, -60] : [20, -20])
  const imgY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"])
  const inView = useInView(ref, { once: true, amount: 0.2 })

  return (
    <motion.div ref={ref} style={reduce ? undefined : { y }} className={cn(i % 2 && "md:mt-24")}>
      <motion.div
        initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
        animate={inView || reduce ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
        transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
      >
        <button type="button" onClick={() => onOpen(s.id)} className="group block w-full text-left" aria-label={`More about ${s.title}`}>
          <motion.div
            layoutId={`card-${s.id}`}
            className="relative h-[min(58vh,560px)] min-h-[320px] overflow-hidden rounded-[1.75rem] bg-[#ebe8e5] [transform:translateZ(0)]"
            transition={{ duration: 0.7, ease }}
          >
            {/* hover zoom lives on its own layer so it never fights the scroll parallax */}
            <div className="absolute inset-0 transition-transform duration-[1.1s] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform group-hover:scale-[1.07]">
              <motion.img
                layoutId={`img-${s.id}`}
                src={s.image}
                alt=""
                loading="eager"
                decoding="async"
                style={reduce ? undefined : { y: imgY }}
                className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover will-change-transform"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/20 transition-opacity duration-700 ease-out group-hover:opacity-60" />

            <div className="absolute top-5 left-5 flex flex-wrap gap-1.5">
              {s.includes.slice(0, 2).map((t) => (
                <span key={t} className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white">
                  {t}
                </span>
              ))}
            </div>

            {/* hover badge: circle grows in with a soft spring, a ring draws round it, the label slides up */}
            <span className="pointer-events-none absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2">
              <span className="absolute inset-0 scale-0 rounded-full bg-white/95 opacity-0 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)] backdrop-blur-sm transition-[scale,opacity] duration-[650ms] ease-[cubic-bezier(.34,1.45,.64,1)] group-hover:scale-100 group-hover:opacity-100" />
              <svg viewBox="0 0 120 120" className="absolute -inset-2 size-[calc(100%+1rem)] -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="57"
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.7"
                  strokeWidth="1.5"
                  pathLength="1"
                  strokeDasharray="1"
                  className="[stroke-dashoffset:1] transition-[stroke-dashoffset] delay-150 duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:[stroke-dashoffset:0]"
                />
              </svg>
              <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-full">
                <span className="flex translate-y-6 items-center gap-1.5 text-sm font-semibold text-ink opacity-0 transition-[translate,opacity] delay-100 duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
                  View <span aria-hidden="true">↗</span>
                </span>
              </span>
            </span>

            <span className="absolute right-6 bottom-4 text-[5rem] leading-none font-display font-semibold tracking-[-0.06em] text-white/90 tabular-nums sm:text-[6.5rem]">
              0{i + 1}
            </span>
          </motion.div>

          <div className="mt-5 flex items-start justify-between gap-6">
            <div>
              <h3 className="text-3xl tracking-[-0.04em] sm:text-[2.6rem]">
                <RollText>{s.title}</RollText>
              </h3>
              <p className="mt-2 max-w-md text-ink/60">{s.summary}</p>
            </div>
            <span className="mt-2 grid size-12 shrink-0 place-items-center rounded-full border border-ink/15 transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-ink group-hover:bg-ink group-hover:text-white">
              →
            </span>
          </div>
        </button>
      </motion.div>
    </motion.div>
  )
}

function Sheet({ s, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    lockScroll(true)
    return () => {
      document.removeEventListener("keydown", onKey)
      lockScroll(false)
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-3 sm:p-8" role="dialog" aria-modal="true" aria-label={s.title}>
      <motion.div
        className="absolute inset-0 bg-ink/50 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        layoutId={`card-${s.id}`}
        transition={{ duration: 0.7, ease }}
        data-lenis-prevent
        className="relative grid max-h-[92dvh] w-full max-w-5xl overflow-hidden overflow-y-auto rounded-[2rem] bg-white md:grid-cols-2"
      >
        <div className="relative h-64 overflow-hidden md:h-auto md:min-h-[34rem]">
          <motion.img layoutId={`img-${s.id}`} src={s.image} alt="" className="absolute inset-0 size-full object-cover" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.35, duration: 0.6, ease } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="p-8 sm:p-12"
        >
          <p className="text-sm font-semibold text-cobalt-bright">{s.label}</p>
          <h3 className="mt-2 text-4xl tracking-[-0.04em]">{s.title}</h3>
          <p className="mt-4 text-ink/60">{s.summary}</p>
          <ul className="mt-8 divide-y divide-black/8 border-y border-black/8">
            {s.includes.map((item, i) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0, transition: { delay: 0.45 + i * 0.06 } }}
                className="flex items-center gap-3 py-3.5"
              >
                <FontAwesomeIcon icon={faCheck} className="text-sm text-cobalt-bright" />
                {item}
              </motion.li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink/60">
            Built by us: <span className="font-semibold text-ink">{s.example}</span>
          </p>
          <PillButton href="#contact" onClick={onClose} className="mt-8">
            Start a {s.label} project
          </PillButton>
        </motion.div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition-transform duration-300 hover:rotate-90"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </motion.div>
    </div>
  )
}

export default function Services() {
  const [open, setOpen] = useState(null)
  const current = services.find((s) => s.id === open)

  return (
    <section id="build" className="relative scroll-mt-16 overflow-x-clip bg-white pt-16 sm:pt-24 pb-14 sm:pb-16">
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-10">
        {/* sits between the heading and the intro; only on screens wide enough for it */}
        <CodeWindow className="absolute top-0 right-[calc(22rem+5rem)] hidden min-[1360px]:block" />
        <SectionHead
          index={1}
          label="Services"
          lines={["What we", { text: "build.", accent: true }]}
          intro="Four kinds of work, one team. Open a card to see exactly what’s included."
        />

        <div className="mt-20 grid gap-x-10 gap-y-16 md:grid-cols-2 md:gap-y-10">
          {services.map((s, i) => (
            <Card key={s.id} s={s} i={i} onOpen={setOpen} />
          ))}
        </div>
      </div>

      <AnimatePresence>{current && <Sheet s={current} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
