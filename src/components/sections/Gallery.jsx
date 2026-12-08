import { useCallback, useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faChevronLeft, faChevronRight, faXmark } from "@fortawesome/free-solid-svg-icons"
import { gallery } from "@/data/site"
import { SectionHead } from "@/components/fx/Section"
import { lockScroll } from "@/components/fx/premium"
import { cn } from "@/lib/utils"


const ease = [0.76, 0, 0.24, 1]
const wrap = (min, max, v) => {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}


/* A row that drifts on its own and speeds up with scroll velocity. */
function VelocityRow({ items, base = 2.5, onOpen }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [0, 1000], [0, 4], { clamp: false })
  const dir = useRef(base > 0 ? 1 : -1)
  const pct = useTransform(x, (v) => `${wrap(-50, 0, v)}%`)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    const f = factor.get()
    if (f < 0) dir.current = -Math.sign(base)
    else if (f > 0) dir.current = Math.sign(base)
    let move = dir.current * Math.abs(base) * (delta / 1000)
    move += move * Math.abs(f)
    x.set(x.get() + move * 0.6)
  })

  const row = [...items, ...items]
  return (
    <div className="overflow-hidden">
      <motion.div style={reduce ? undefined : { x: pct }} className="flex w-max gap-4 py-2">
        {row.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onOpen(src)}
            aria-label="Open photo"
            tabIndex={i >= items.length ? -1 : 0}
            className={cn(
              "group relative h-56 shrink-0 overflow-hidden rounded-2xl bg-ink sm:h-72",
              i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"
            )}
          >
            <img
              src={src}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-[opacity,scale] duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform group-hover:scale-[1.06]"
            />
            <span className="absolute inset-0 bg-black/0 transition-colors duration-700 ease-out group-hover:bg-black/15" />
            <span className="absolute right-3 bottom-3 grid size-9 translate-y-3 scale-75 place-items-center rounded-full bg-white text-sm text-ink opacity-0 transition-[translate,scale,opacity] duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
              +
            </span>
          </button>
        ))}
      </motion.div>
    </div>
  )
}

function Lightbox({ index, onClose, onStep }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") onStep(1)
      if (e.key === "ArrowLeft") onStep(-1)
    }
    document.addEventListener("keydown", onKey)
    lockScroll(true)
    return () => {
      document.removeEventListener("keydown", onKey)
      lockScroll(false)
    }
  }, [onClose, onStep])

  return (
    <motion.div
      className="fixed inset-0 z-[95] flex flex-col bg-ink/95 p-4 text-white backdrop-blur-xl sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ clipPath: "inset(100% 0 0 0)" }}
      animate={{ clipPath: "inset(0% 0 0 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.7, ease }}
    >
      <div className="flex items-center justify-between text-sm text-white/60">
        <span className="tabular-nums">
          {String(index + 1).padStart(2, "0")} / {gallery.length}
        </span>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 transition-transform duration-300 hover:rotate-90">
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden py-4">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={index}
            src={gallery[index]}
            alt=""
            initial={{ opacity: 0, scale: 0.94, x: 60 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.94, x: -60 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-center gap-3">
        {[
          [-1, faChevronLeft, "Previous photo"],
          [1, faChevronRight, "Next photo"],
        ].map(([d, icon, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => onStep(d)}
            aria-label={label}
            className="grid size-12 place-items-center rounded-full bg-white/10 transition-colors hover:bg-cobalt-bright"
          >
            <FontAwesomeIcon icon={icon} />
          </button>
        ))}
      </div>
    </motion.div>
  )
}


/*
  Scattered floating photos. Each one has its own slot (x/y/width in % of the
  stage) around an empty centre, and drifts only a little, so nothing collides.
*/
const SPOTS = [
  { l: 3, t: 4, w: 15, d: 1.0, r: -4 },
  { l: 23, t: 10, w: 12, d: 0.6, r: 5 },
  { l: 52, t: 2, w: 11, d: 1.3, r: -3 },
  { l: 78, t: 5, w: 17, d: 0.8, r: 4 },
  { l: 70, t: 36, w: 13, d: 1.2, r: -5 },
  { l: 4, t: 42, w: 17, d: 0.7, r: 3 },
  { l: 25, t: 66, w: 14, d: 1.1, r: -3 },
  { l: 50, t: 72, w: 12, d: 0.9, r: 4 },
  { l: 78, t: 62, w: 15, d: 1.4, r: -4 },
]

function FloatPhoto({ src, spot, i, progress, onOpen }) {
  const reduce = useReducedMotion()
  const y = useTransform(progress, [0, 1], [spot.d * 60, -spot.d * 60])
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(src)}
      aria-label="Open photo"
      style={{ left: `${spot.l}%`, top: `${spot.t}%`, width: `${spot.w}%`, y: reduce ? 0 : y, rotate: spot.r }}
      initial={reduce ? false : { opacity: 0, scale: 0.7 }}
      // entrance has its own spring + stagger; hover in/out uses a slow, even ease
      whileInView={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 70, damping: 18, delay: (i % 5) * 0.08 } }}
      whileHover={{ rotate: 0, scale: 1.05, zIndex: 20 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="group absolute aspect-[4/3] overflow-hidden rounded-2xl bg-ink shadow-[0_30px_60px_-28px_rgb(13_15_26/0.5)] ring-4 ring-white transition-shadow duration-700 hover:shadow-[0_45px_80px_-30px_rgb(13_15_26/0.6)]"
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        className="size-full object-cover transition-[opacity,scale] duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform group-hover:scale-[1.08]"
      />
    </motion.button>
  )
}

export default function Gallery() {
  const [open, setOpen] = useState(null)

  const openSrc = useCallback((src) => setOpen(gallery.indexOf(src)), [])
  const step = useCallback((d) => setOpen((i) => (i + d + gallery.length) % gallery.length), [])
  const close = useCallback(() => setOpen(null), [])

  const stage = useRef(null)
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] })
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  const floating = gallery.slice(0, SPOTS.length)
  const row = gallery.slice(SPOTS.length)

  return (
    <section id="gallery" className="relative scroll-mt-16 overflow-x-clip bg-white pt-28 pb-14 sm:pt-40 sm:pb-16">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
        <SectionHead
          index={5}
          label="Gallery"
          lines={["Life at", { text: "Ambala IT.", accent: true }]}
          intro="Client signings, launches, office life and team retreats — the people behind the software."
        />
      </div>

      {/* desktop: floating photos around a clear centre */}
      <div ref={stage} className="relative mx-auto mt-10 hidden h-[88vh] min-h-[640px] max-w-[1600px] md:block">
        {floating.map((src, i) => (
          <FloatPhoto key={src} src={src} spot={SPOTS[i]} i={i} progress={progress} onOpen={openSrc} />
        ))}
        <div className="pointer-events-none absolute top-[36%] left-1/2 w-[30%] -translate-x-1/2 text-center">
          <p className="text-[5.5rem] leading-none font-display font-semibold tracking-[-0.06em] text-gradient">{gallery.length}+</p>
          <p className="mt-3 text-ink/55">moments from one team across Dhaka, the UK and Ghana.</p>
        </div>
      </div>

      {/* mobile: simple grid */}
      <div className="mt-12 grid grid-cols-2 gap-3 px-5 md:hidden">
        {floating.slice(0, 6).map((src) => (
          <button key={src} type="button" onClick={() => openSrc(src)} aria-label="Open photo" className="aspect-[4/3] overflow-hidden rounded-2xl bg-ink">
            <img src={src} alt="" loading="lazy" className="size-full object-cover" />
          </button>
        ))}
      </div>

      <div className="mt-4 sm:mt-6">
        <VelocityRow items={row} base={2} onOpen={openSrc} />
      </div>

      <div className="mx-auto mt-12 flex max-w-[1400px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-10">
        <p className="text-ink/55">Tap any photo to view it full screen.</p>
        <a href="https://ambalait.com/gallery" target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 font-semibold">
          See the full gallery
          <span className="grid size-10 place-items-center rounded-full border border-ink/15 transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-cobalt-bright group-hover:bg-cobalt-bright group-hover:text-white">
            →
          </span>
        </a>
      </div>

      <AnimatePresence>{open !== null && <Lightbox index={open} onClose={close} onStep={step} />}</AnimatePresence>
    </section>
  )
}
