import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"

/*
  Image frame that grows from a card into the full viewport as you scroll.
  The title uses a difference blend, so it inverts over the photo and the page.
*/
function Title({ titleX, titleX2, reduce, className }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center ${className}`}>
      <motion.p style={reduce ? undefined : { x: titleX }} className="text-[14vw] leading-[0.85] font-display font-semibold tracking-[-0.06em] whitespace-nowrap">
        We build.
      </motion.p>
      <motion.p style={reduce ? undefined : { x: titleX2 }} className="text-[14vw] leading-[0.85] font-display font-semibold tracking-[-0.06em] whitespace-nowrap">
        We stay.
      </motion.p>
    </div>
  )
}

export default function Showreel() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const clip = useTransform(scrollYProgress, [0, 0.8], ["inset(18% 22% 18% 22% round 36px)", "inset(0% 0% 0% 0% round 0px)"])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.2, 1])
  const titleX = useTransform(scrollYProgress, [0, 1], ["-25%", "0%"])
  const titleX2 = useTransform(scrollYProgress, [0, 1], ["25%", "0%"])
  const captionO = useTransform(scrollYProgress, [0.75, 0.95], [0, 1])
  const t = { titleX, titleX2, reduce }

  return (
    <section ref={ref} className="relative h-[220vh] bg-white">
      <h2 className="sr-only">We build. We stay.</h2>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={reduce ? undefined : { clipPath: clip }} className="absolute inset-0 bg-ink will-change-[clip-path]">
          <motion.img
            src="/images/office.webp"
            alt="A bright, modern open-plan office"
            decoding="async"
            style={reduce ? undefined : { scale: imgScale }}
            className="absolute inset-0 size-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/60" />
        </motion.div>

        <Title {...t} className="text-white mix-blend-difference" />

        <motion.div
          style={reduce ? undefined : { opacity: captionO }}
          className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1400px] flex-col justify-between gap-4 px-6 pb-10 text-white sm:flex-row sm:items-end sm:px-10"
        >
          <p className="max-w-md text-2xl font-semibold tracking-tight sm:text-3xl">From first call to go-live, and long after.</p>
          <p className="max-w-xs text-white/80">Support through our ticketing desk, with people in three time zones.</p>
        </motion.div>
      </div>
    </section>
  )
}
