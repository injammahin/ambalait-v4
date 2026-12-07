import { Suspense, lazy, useRef } from "react"
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { PillButton } from "@/components/fx/premium"

const HeroScene = lazy(() => import("@/components/three/HeroScene"))

const ease = [0.76, 0, 0.24, 1]

function Line({ children, delay, className }) {
  const reduce = useReducedMotion()
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className={"block " + (className ?? "")}
        initial={{ y: reduce ? 0 : "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.2, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export default function Hero({ ready = true }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const visible = useInView(ref, { margin: "100px" })
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const sceneY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 0.85])
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#ffffff_0%,#f4f2f0_55%,#ebe8e5_100%)]"
    >
      {/* 3D scene */}
      <motion.div
        style={reduce ? undefined : { y: sceneY, scale: sceneScale }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={ready ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="absolute inset-0"
      >
        <Suspense fallback={null}>
          <HeroScene eventSource={ref} reduce={!!reduce} paused={!visible} />
        </Suspense>
      </motion.div>

      {/* overlay copy */}
      <motion.div
        style={reduce ? undefined : { y: textY, opacity: fade }}
        className="pointer-events-none relative mx-auto flex h-full max-w-[1400px] flex-col justify-between px-5 pt-24 pb-8 sm:px-10 sm:pb-10"
      >
        <div className="flex justify-between text-[0.8rem] font-medium text-ink/55">
          <motion.span initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.8 }}>
            Software studio — est. in Dhaka
          </motion.span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ delay: 0.9 }}
            className="hidden sm:block"
          >
            ERP · LMS · Custom software · Websites
          </motion.span>
        </div>

        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <h1 className="text-[13vw] leading-[0.9] tracking-[-0.055em] sm:text-[10vw] lg:text-[8.2rem] xl:text-[9.5rem]">
            {ready && (
              <>
                <Line delay={0.1}>Software</Line>
                <Line delay={0.2}>built around</Line>
                <Line delay={0.3} className="text-gradient">
                  your business.
                </Line>
              </>
            )}
            {!ready && <span className="invisible">Software built around your business.</span>}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto max-w-sm pb-3"
          >
            <p className="text-[1.05rem] leading-snug text-ink/70">
              Ambala IT designs and builds ERP systems, learning platforms, custom software and websites — then stays
              on to support them.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PillButton href="#contact">Start a project</PillButton>
              <span className="flex items-center gap-2 text-[0.8rem] text-ink/50">
                <span className="relative h-8 w-px overflow-hidden bg-ink/15">
                  <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-ink" />
                </span>
                Scroll
              </span>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
