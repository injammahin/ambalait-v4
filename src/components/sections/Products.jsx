import { useLayoutEffect, useRef, useState } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { products, stack } from "@/data/site"
import { SectionHead } from "@/components/fx/Section"
import { RollText } from "@/components/fx/premium"
import { Orb } from "@/components/fx/Decor"


function ProductCard({ p, i }) {
  return (
    <article className="group relative flex h-[68vh] max-h-[640px] min-h-[460px] w-[82vw] shrink-0 flex-col overflow-hidden rounded-[2rem] bg-ink text-white sm:w-[26rem] lg:w-[30rem]">
      <div className="relative h-[58%] overflow-hidden">
        <img
          src={p.image}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
        <span className="absolute top-5 left-5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium">{p.tag}</span>
        <span className="absolute top-5 right-5 text-sm text-white/70 tabular-nums">0{i + 1}</span>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-cobalt-bright to-[#ff5a36] text-sm transition-transform duration-500 group-hover:rotate-12">
            <FontAwesomeIcon icon={p.icon} />
          </span>
          <h3 className="text-3xl text-white">
            <RollText>{p.name}</RollText>
          </h3>
        </div>
        <p className="mt-4 text-white/60">{p.body}</p>
        <span className="mt-auto flex items-center justify-between border-t border-white/10 pt-5 text-sm text-white/70">
          Live and maintained by our team
          <span className="grid size-10 place-items-center rounded-full border border-white/20 transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-white group-hover:bg-white group-hover:text-ink">
            →
          </span>
        </span>
      </div>
    </article>
  )
}

function StackCard() {
  return (
    <div className="flex h-[68vh] max-h-[640px] min-h-[460px] w-[82vw] shrink-0 flex-col justify-between rounded-[2rem] border border-ink/10 bg-white p-8 sm:w-[26rem] lg:w-[30rem]">
      <div>
        <p className="text-sm font-medium text-ink/50">Built with</p>
        <p className="mt-2 text-4xl font-bold tracking-[-0.045em]">The tools we trust.</p>
      </div>
      <ul className="grid grid-cols-3 gap-3">
        {stack.map((s) => (
          <li
            key={s.name}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl bg-[#f5f4f2] text-ink/60 transition-all duration-300 hover:-translate-y-1 hover:bg-ink hover:text-white"
          >
            <FontAwesomeIcon icon={s.icon} className="text-2xl" />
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
  const [pin, setPin] = useState(false)

  useLayoutEffect(() => {
    const measure = () => {
      const lg = window.innerWidth >= 1024 && !reduce
      setPin(lg)
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth))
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
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -dist]), { stiffness: 140, damping: 30, mass: 0.4 })
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])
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
      <div className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-10 sm:pt-40">
        <SectionHead
          index={4}
          label="Products"
          lines={["Products we", { text: "run ourselves.", accent: true }]}
          intro="These platforms are live, maintained by our own team, and shape how we approach every project."
        />
      </div>

      <div ref={section} style={pin ? { height: `calc(100vh + ${dist}px)` } : undefined} className="relative mt-10">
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
        <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-28 sm:px-10">
          {cards}
        </div>
      )}
      </div>
      {pin && <div className="h-20" />}
    </section>
  )
}
