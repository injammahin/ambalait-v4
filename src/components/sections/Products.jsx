import { useLayoutEffect, useRef, useState } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { products, stack } from "@/data/site"
import { SectionHead } from "@/components/fx/Section"
import { RollText } from "@/components/fx/premium"
import { Orb } from "@/components/fx/Decor"


function ProductCard({ p, i }) {
  return (
    <article className="group relative flex h-[68vh] max-h-[640px] min-h-[460px] w-[82vw] shrink-0 flex-col overflow-hidden rounded-[2rem] bg-ink text-white transition-[translate,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform:translateZ(0)] hover:-translate-y-2 hover:shadow-[0_40px_70px_-35px_rgb(13_15_26/0.7)] sm:w-[26rem] lg:w-[30rem]">
      <div className="relative h-[58%] overflow-hidden">
        <img
          src={p.image}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-[opacity,scale] duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent transition-opacity duration-700 group-hover:opacity-80" />
        <span className="absolute top-5 left-5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium">{p.tag}</span>
        <span className="absolute top-5 right-5 text-sm text-white/70 tabular-nums">0{i + 1}</span>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-cobalt-bright to-[#ff5a36] text-sm transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-[8deg]">
            <FontAwesomeIcon icon={p.icon} />
          </span>
          <h3 className="text-3xl text-white">
            <RollText>{p.name}</RollText>
          </h3>
        </div>
        <p className="mt-4 text-white/60">{p.body}</p>
        <span className="mt-auto flex items-center justify-between border-t border-white/10 pt-5 text-sm text-white/70">
          Live and maintained by our team
          <span className="grid size-10 place-items-center rounded-full border border-white/20 transition-[rotate,background-color,border-color,color] duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-[-45deg] group-hover:border-white group-hover:bg-white group-hover:text-ink">
            →
          </span>
        </span>
      </div>
    </article>
  )
}

function StackCard() {
  return (
    <div className="flex h-[68vh] max-h-[640px] min-h-[460px] w-[82vw] shrink-0 flex-col rounded-[2rem] border border-ink/10 bg-white p-7 sm:w-[26rem] lg:w-[30rem]">
      <div>
        <p className="text-sm font-medium text-ink/50">Built with</p>
        <p className="mt-2 text-4xl font-bold tracking-[-0.045em]">The tools we trust.</p>
      </div>
      <ul className="mt-6 grid min-h-0 flex-1 grid-cols-3 auto-rows-fr gap-2.5">
        {stack.map((s) => (
          <li
            key={s.name}
            className="flex min-h-0 flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#f5f4f2] text-ink/60 transition-all duration-300 hover:-translate-y-1 hover:bg-ink hover:text-white"
          >
            <FontAwesomeIcon icon={s.icon} className="text-xl" />
            <span className="text-[0.7rem] font-medium">{s.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Products() {
  const reduce = useReducedMotion()
  const section = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  const [hold, setHold] = useState(0) // extra scroll at the end so the last card rests in view
  const [pin, setPin] = useState(false)

  useLayoutEffect(() => {
    const measure = () => {
      const lg = window.innerWidth >= 1024 && !reduce
      setPin(lg)
      setHold(Math.round(window.innerHeight * 0.7))
      // stop with a small, even gap after the last card (40-110px depending on
      // screen width); visible width excludes the scrollbar
      const cw = document.documentElement.clientWidth
      const edge = Math.min(110, Math.max(40, (cw - 1320) / 2))
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - 40 - (cw - edge)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [reduce, pin])

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] })
  // cards finish moving before the pin releases, then hold still for `hold` px
  const end = dist + hold > 0 ? dist / (dist + hold) : 1
  const x = useSpring(useTransform(scrollYProgress, [0, end], [0, -dist], { clamp: true }), { stiffness: 170, damping: 32, mass: 0.35 })
  const bar = useTransform(scrollYProgress, [0, end], ["0%", "100%"], { clamp: true })
  const ghostX = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"])

  const cards = (
    <>
      {products.map((p, i) => (
        <ProductCard key={p.name} p={p} i={i} />
      ))}
      <StackCard />
    </>
  )

  return (
    <section id="products" className="scroll-mt-16 overflow-x-clip bg-[#f5f4f2] relative">
      <Orb color="ink" size={40} className="top-[14rem] right-[24%] hidden md:block" speed={50} />
      <div className="mx-auto max-w-[1400px] px-5 pt-16 sm:pt-24 sm:px-10">
        <SectionHead
          index={4}
          label="Products"
          lines={["Products we", { text: "run ourselves.", accent: true }]}
          intro="These platforms are live, maintained by our own team, and shape how we approach every project."
        />
      </div>

      <div ref={section} style={pin ? { height: `calc(100vh + ${dist + hold}px)` } : undefined} className="relative mt-10">
      {pin ? (
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
            <motion.p
              aria-hidden="true"
              style={{ x: ghostX }}
              className="pointer-events-none absolute top-[8%] left-0 text-[18vw] leading-none font-display font-semibold tracking-[-0.07em] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgb(29_29_31/0.08)]"
            >
              Naba ERP · TallyBoi · Ambala Shop · Ambala Support
            </motion.p>
            <motion.div ref={track} style={{ x }} className="relative flex w-max gap-6 px-10">
              {cards}
            </motion.div>
            <div className="mx-auto mt-10 h-[2px] w-full max-w-[1320px] overflow-hidden rounded-full bg-ink/10">
              <motion.div style={{ width: bar }} className="h-full bg-ink" />
            </div>
          </div>
      ) : (
        <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-14 sm:px-10 sm:pb-16">
          {cards}
        </div>
      )}
      </div>
      {pin && <div className="h-14 sm:h-16" />}
    </section>
  )
}
