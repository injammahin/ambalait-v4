import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { process } from "@/data/site"
import { SectionHead } from "@/components/fx/Section"
import { cn } from "@/lib/utils"
import { Orb } from "@/components/fx/Decor"


const ease = [0.76, 0, 0.24, 1]

function Step({ step, i, active, onActive }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" })
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] })
  const clip = useTransform(scrollYProgress, [0.4, 1], ["inset(100% 0 0 0)", "inset(0% 0 0 0)"])
  const reduce = useReducedMotion()

  useEffect(() => {
    if (inView) onActive(i)
  }, [inView, i, onActive])

  return (
    <li ref={ref} className="relative flex min-h-[60vh] flex-col justify-center py-12 last:min-h-0 last:pb-0 lg:min-h-[80vh] lg:last:min-h-[55vh]">
      <img src={step.image} alt="" loading="lazy" className="mb-8 aspect-[4/3] w-full rounded-3xl object-cover lg:hidden" />

      {/* giant number: outline that fills with colour as it reaches the centre */}
      <div className="relative w-fit text-[9rem] leading-[0.8] font-display font-semibold tracking-[-0.07em] tabular-nums sm:text-[13rem]">
        <span className="text-transparent [-webkit-text-stroke:1.5px_rgb(29_29_31/0.18)]">0{i + 1}</span>
        <motion.span
          aria-hidden="true"
          style={reduce ? undefined : { clipPath: clip }}
          className="text-gradient absolute inset-0"
        >
          0{i + 1}
        </motion.span>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <span className={cn("rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-500", active ? "bg-ink text-white" : "bg-ink/5 text-ink/50")}>
          {step.duration}
        </span>
      </div>
      <h3 className={cn("mt-4 text-5xl tracking-[-0.045em] transition-colors duration-700 sm:text-6xl", active ? "text-ink" : "text-ink/25")}>
        {step.title}
      </h3>
      <p className={cn("mt-4 max-w-md text-lg transition-colors duration-700", active ? "text-ink/65" : "text-ink/30")}>{step.body}</p>
    </li>
  )
}

export default function Process() {
  const [active, setActive] = useState(0)
  const listRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start center", "end center"] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section
      id="process"
      className="relative scroll-mt-16 bg-[linear-gradient(180deg,#ffffff_0%,#f4f2f0_40%,#f4f2f0_80%,#ffffff_100%)] pt-16 sm:pt-24 pb-14 sm:pb-16"
    >
      <Orb color="white" size={130} className="top-[7rem] right-[5%] hidden md:block" speed={100} />
      <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
        <SectionHead
          index={3}
          label="Process"
          lines={["How a project", { text: "runs.", accent: true }]}
          intro="A clear path from first call to go-live. You see working software every two weeks, not just at the end."
        />

        <div className="mt-10 grid gap-16 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative">
            <div className="absolute top-0 bottom-0 -left-5 hidden w-px bg-ink/10 lg:block">
              <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-cobalt-bright via-[#ff5a36] to-ion" />
            </div>
            <ol ref={listRef}>
              {process.map((step, i) => (
                <Step key={step.title} step={step} i={i} active={active === i} onActive={setActive} />
              ))}
            </ol>
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-[12vh] h-[76vh] overflow-hidden rounded-[2rem] bg-ink shadow-[0_60px_120px_-40px_rgb(13_21_48/0.45)]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  className="absolute inset-0"
                  initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 1, ease }}
                >
                  <motion.img
                    src={process[active].image}
                    alt=""
                    initial={{ scale: 1.25 }}
                    animate={{ scale: 1.05 }}
                    transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                    className="size-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <div className="flex items-end justify-between">
                  <div className="overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={active}
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "-100%" }}
                        transition={{ duration: 0.5, ease }}
                        className="text-3xl font-bold tracking-[-0.04em]"
                      >
                        {process[active].title}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                  <span className="text-sm text-white/70 tabular-nums">
                    0{active + 1} / 0{process.length}
                  </span>
                </div>
                <div className="mt-5 flex gap-2">
                  {process.map((_, i) => (
                    <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                      <motion.span
                        className="block h-full rounded-full bg-white"
                        animate={{ width: i <= active ? "100%" : "0%" }}
                        transition={{ duration: 0.7, ease }}
                      />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
