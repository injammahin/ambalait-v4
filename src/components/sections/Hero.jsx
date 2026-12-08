import { Suspense, lazy, useRef } from "react"
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { PillButton } from "@/components/fx/premium"

const HeroScene = lazy(() => import("@/components/three/HeroScene"))

const smooth = [0.22, 1, 0.36, 1]
const CHAR = 0.045 // seconds per typed character

/*
  Headline that types itself in from the left: each line is revealed one
  character at a time (a stepped clip, so the gradient stays intact), with a
  red caret riding the edge. The caret blinks on the last line when done.
*/
const LINES = [
  { text: "Software", className: "" },
  { text: "built around", className: "" },
  { text: "your business.", className: "text-gradient" },
]

function TypeLine({ text, className, start, last, ready, reduce }) {
  const n = text.length
  const dur = n * CHAR
  const steps = (t) => Math.floor(t * n) / n
  if (reduce)
    return (
      <span className={"block " + className}>
        {text}
      </span>
    )
  return (
    <span className="relative block w-fit pb-[0.06em]">
      <span aria-hidden="true" className={"invisible block " + className}>
        {text}
      </span>
      <motion.span
        aria-hidden="true"
        className={"absolute inset-0 block " + className}
        initial={{ clipPath: "inset(-10% 100% -10% 0)" }}
        animate={ready ? { clipPath: "inset(-10% 0% -10% 0)" } : {}}
        transition={{ duration: dur, delay: start, ease: steps }}
      >
        {text}
      </motion.span>
      {/* caret */}
      <motion.span
        aria-hidden="true"
        className="absolute top-[12%] bottom-[14%] w-[0.06em] rounded-full bg-cobalt-bright"
        initial={{ left: "0%", opacity: 0 }}
        animate={
          ready
            ? {
                left: ["0%", "100%"],
                opacity: last ? [0, 1, 1, 1, 0, 1, 0, 1, 0] : [0, 1, 1, 0],
              }
            : {}
        }
        transition={{
          left: { duration: dur, delay: start, ease: steps },
          opacity: last
            ? { duration: dur + 2.4, delay: start, times: [0, 0.01, dur / (dur + 2.4), 0.72, 0.78, 0.84, 0.9, 0.95, 1] }
            : { duration: dur + 0.15, delay: start, times: [0, 0.02, 0.96, 1] },
        }}
      />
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

  // line start times, typed one after another
  let t = 0.15
  const starts = LINES.map((l) => {
    const s = t
    t += l.text.length * CHAR + 0.12
    return s
  })
  const typed = t // when the headline is finished

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#ffffff_0%,#f4f2f0_55%,#ebe8e5_100%)]"
    >
      {/* dot grid, fading out towards the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(29_29_31/0.11)_1px,transparent_1.2px)] [background-size:26px_26px] [mask-image:radial-gradient(70%_60%_at_60%_40%,black,transparent)]"
      />

      {/* 3D logos */}
      <motion.div
        style={reduce ? undefined : { y: sceneY, scale: sceneScale }}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 0.6 }}
        className="absolute inset-0"
      >
        <Suspense fallback={null}>
          <HeroScene eventSource={ref} reduce={!!reduce} paused={!visible} play={ready} />
        </Suspense>
      </motion.div>

      {/* overlay copy */}
      <motion.div
        style={reduce ? undefined : { y: textY, opacity: fade }}
        className="pointer-events-none relative mx-auto flex h-full max-w-[1400px] flex-col justify-between px-5 pt-24 pb-10 sm:px-10 lg:pb-[17vh]"
      >
        <div className="flex justify-between text-[0.8rem] font-medium text-ink/55">
          <motion.span initial={{ opacity: 0, x: -12 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.2, duration: 0.8, ease: smooth }}>
            Software studio — est. in Dhaka
          </motion.span>
          <motion.span
            initial={{ opacity: 0, x: 12 }}
            animate={ready ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.8, ease: smooth }}
            className="hidden sm:block"
          >
            ERP · LMS · Custom software · Websites
          </motion.span>
        </div>

        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, ease: smooth }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3.5 py-1.5 text-[0.8rem] font-medium text-ink/70 shadow-[0_8px_24px_-16px_rgb(13_15_26/0.4)]"
            >
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e] opacity-60" />
                <span className="relative size-2 rounded-full bg-[#22c55e]" />
              </span>
              Available for new projects
            </motion.span>

            <h1 className="text-[clamp(2.6rem,12vw,4.5rem)] leading-[0.95] tracking-[-0.04em] sm:text-[min(9vw,11vh)] lg:text-[clamp(4rem,min(7vw,12.5vh),7.4rem)]">
              <span className="sr-only">Software built around your business.</span>
              {LINES.map((l, i) => (
                <TypeLine key={l.text} {...l} start={starts[i]} last={i === LINES.length - 1} ready={ready} reduce={reduce} />
              ))}
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: reduce ? 0 : typed - 0.4, ease: smooth }}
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
