import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { lockScroll } from "@/components/fx/premium"
import AmbalaLogoAnimated, { INTRO_DURATION } from "./AmbalaLogoAnimated"
import { usePageLoad } from "./usePageLoad"

const COLORS = { bg: "#FFFFFF", red: "#ED1C24", grey: "#808285", track: "rgba(128,130,133,0.15)" }
const FLY_EASE = [0.76, 0, 0.24, 1]
const FLY = 0.85 // seconds for the logo to glide into the navbar
const REVEAL = 0.75 // seconds for the white screen to fade off the homepage

const navLogo = () => document.querySelector('header img[src="/logo.png"]')

/**
 * Full-screen Ambala IT preloader.
 * Intro → the logo flies into the navbar logo spot → the page fades in.
 *
 * @param {() => void} onNav   called as the flight starts (navbar slides in to meet the logo)
 * @param {() => void} onDone  called as the page reveal starts
 */
export default function Preloader({ minDuration = 1000, onNav, onDone }) {
  const reduceMotion = useReducedMotion()
  const { progress, isLoaded } = usePageLoad()
  const logoRef = useRef(null)

  const [minTimePassed, setMinTimePassed] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  // intro → fly → reveal → gone
  const [stage, setStage] = useState("intro")
  const [fly, setFly] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.preloading = "1"
    lockScroll(true)
    const minId = setTimeout(() => setMinTimePassed(true), minDuration)
    const introId = setTimeout(() => setIntroDone(true), INTRO_DURATION * 1000)
    return () => {
      clearTimeout(minId)
      clearTimeout(introId)
    }
  }, [minDuration])

  // start the flight once everything is ready
  useEffect(() => {
    if (stage !== "intro" || !isLoaded || !minTimePassed || !(introDone || reduceMotion)) return
    const img = navLogo()
    const src = logoRef.current?.getBoundingClientRect()
    if (reduceMotion || !img || !src?.height) {
      setStage("reveal")
      return
    }
    // where the nav logo will sit once the header has slid down to y = 0
    const header = img.closest("header").getBoundingClientRect()
    const t = img.getBoundingClientRect()
    const scale = t.height / src.height
    setFly({ x: t.left - src.left, y: t.top - header.top - src.top, scale })
    setStage("fly")
    onNav?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, isLoaded, minTimePassed, introDone, reduceMotion])

  useEffect(() => {
    if (stage !== "reveal") return
    delete document.documentElement.dataset.preloading // real nav logo takes over
    onNav?.()
    onDone?.()
    const id = setTimeout(() => {
      lockScroll(false)
      setStage("gone")
    }, REVEAL * 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  const phase = reduceMotion || stage !== "intro" ? "static" : introDone ? "idle" : "intro"

  return (
    <AnimatePresence>
      {stage !== "gone" && (
        <motion.div
          key="ambala-preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading Ambala IT"
          className="pointer-events-none fixed inset-0 z-[9999]"
          initial={false}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {/* white screen: fades slowly to reveal the homepage */}
          <motion.div
            className="absolute inset-0"
            style={{ backgroundColor: COLORS.bg }}
            animate={{ opacity: stage === "reveal" ? 0 : 1 }}
            transition={{ duration: REVEAL, ease: [0.4, 0, 0.2, 1] }}
          />

          <div className="relative flex size-full items-center justify-center">
            <div className="flex w-[180px] flex-col items-center md:w-[280px]">
              <motion.div
                ref={logoRef}
                className="w-full"
                style={{ transformOrigin: "0 0" }}
                // after landing it stays put over the real nav logo while the page fades in
                animate={(stage === "fly" || stage === "reveal") && fly ? { x: fly.x, y: fly.y, scale: fly.scale } : {}}
                transition={{ duration: FLY, ease: FLY_EASE }}
                onAnimationComplete={() => stage === "fly" && setStage("reveal")}
              >
                <AmbalaLogoAnimated phase={phase} colors={COLORS} className="block h-auto w-full" />
              </motion.div>

              {/* Progress line */}
              <motion.div
                className="mt-5 h-[2px] w-full overflow-hidden rounded-full md:mt-7"
                style={{ backgroundColor: COLORS.track }}
                initial={{ opacity: 0 }}
                animate={{ opacity: stage === "intro" && phase !== "intro" ? 1 : 0 }}
                transition={{ duration: 0.4 }}
              >
                <motion.div className="h-full w-full origin-left rounded-full" style={{ backgroundColor: COLORS.red, scaleX: progress }} />
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
