import { useId } from "react"
import { motion } from "framer-motion"
import { PATHS, VIEWBOX } from "./logoPaths"

const EASE_OUT = [0.22, 1, 0.36, 1] // smooth, confident settle
const EASE_IN_OUT = [0.65, 0, 0.35, 1]

// The "a" + dot sit at x≈0–191. Start them centered in the 1000-wide viewBox.
const A_CENTER_OFFSET = 404

// Timeline (seconds)
const T = {
  dot: 0.0,
  aDraw: 0.238,
  aFill: 0.646,
  swirl: 0.782,
  slide: 0.952,
  letters: 1.169,
  it: 1.394,
  reg: 1.7,
}
export const INTRO_DURATION = 1.938

// Lets SVG transforms scale/move around each shape's own box
const box = (originX = 0.5, originY = 0.5) => ({
  transformBox: "fill-box",
  originX,
  originY,
})

const LETTERS = [
  { key: "m", tall: false },
  { key: "b", tall: true },
  { key: "a", tall: false },
  { key: "l", tall: true },
  { key: "a2", tall: false },
]

/**
 * Animated Ambala IT wordmark.
 * @param {"intro" | "idle" | "static"} phase
 * @param {{ red: string, grey: string, bg: string }} colors
 */
export default function AmbalaLogoAnimated({ phase = "intro", colors, className = "" }) {
  const uid = useId().replace(/:/g, "")
  const { red, grey, bg } = colors

  // Static logo (reduced motion)
  if (phase === "static") {
    return (
      <svg viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`} className={className} role="img" aria-label="Ambala IT">
        <path d={PATHS.aOuter} fill={red} />
        <path d={PATHS.aHole} fill={bg} />
        <path d={PATHS.dot} fill={grey} />
        {LETTERS.map(({ key }) => (
          <path key={key} d={PATHS[key]} fill={grey} />
        ))}
        <path d={PATHS.i} fill={red} />
        <path d={PATHS.t} fill={red} />
        <path d={PATHS.reg} fill={grey} fillRule="evenodd" />
      </svg>
    )
  }

  const idle = phase === "idle"

  return (
    <svg viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`} className={`overflow-visible ${className}`} role="img" aria-label="Ambala IT">
      <defs>
        {/* Soft-edged brush mask for "it" (feathered right edge) */}
        <linearGradient id={`brush-${uid}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.82" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`it-mask-${uid}`} maskUnits="userSpaceOnUse">
          <motion.rect
            y="120"
            height="300"
            width="140"
            fill={`url(#brush-${uid})`}
            initial={{ x: 700 }}
            animate={{ x: 900 }}
            transition={{ delay: T.it, duration: 0.34, ease: EASE_IN_OUT }}
          />
        </mask>
      </defs>

      {/* ---------- "mbala" — staggered rise ---------- */}
      {LETTERS.map(({ key, tall }, i) => (
        <motion.g
          key={key}
          initial={{ y: 70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: T.letters + i * 0.048, duration: 0.374, ease: EASE_OUT }}
        >
          <motion.path
            d={PATHS[key]}
            fill={grey}
            style={box(0.5, 1)}
            initial={{ scaleY: 1 }}
            // Tall ascenders (b, l) stretch up slightly, then settle
            animate={tall ? { scaleY: [1, 1.07, 1] } : { scaleY: 1 }}
            transition={{ delay: T.letters + i * 0.048 + 0.2, duration: 0.374, times: [0, 0.45, 1], ease: EASE_OUT }}
          />
        </motion.g>
      ))}

      {/* ---------- Brand icon: dot + red "a" ---------- */}
      <motion.g initial={{ x: A_CENTER_OFFSET }} animate={{ x: 0 }} transition={{ delay: T.slide, duration: 0.374, ease: EASE_IN_OUT }}>
        {/* Red "a" — line-draw, then fill */}
        <motion.path
          d={PATHS.aOuter}
          stroke={red}
          strokeWidth={3}
          strokeLinejoin="round"
          initial={{ pathLength: 0, fill: red, fillOpacity: 0 }}
          animate={{ pathLength: 1, fillOpacity: 1 }}
          transition={{
            pathLength: { delay: T.aDraw, duration: 0.476, ease: EASE_IN_OUT },
            fillOpacity: { delay: T.aFill, duration: 0.204, ease: "easeOut" },
          }}
        />

        {/* Inner swirl/bowl — quick brush stroke, then fill */}
        <motion.path
          d={PATHS.aHole}
          stroke={bg}
          strokeWidth={3}
          strokeLinecap="round"
          initial={{ pathLength: 0, fill: bg, fillOpacity: 0, scale: 0.9 }}
          animate={{ pathLength: 1, fillOpacity: 1, scale: 1 }}
          style={box()}
          transition={{
            pathLength: { delay: T.swirl, duration: 0.238, ease: EASE_OUT },
            scale: { delay: T.swirl, duration: 0.306, ease: EASE_OUT },
            fillOpacity: { delay: T.swirl + 0.15, duration: 0.136 },
          }}
        />

        {/* Grey dot — pop with bounce, then pulse while idle */}
        <motion.path
          d={PATHS.dot}
          fill={grey}
          style={box()}
          initial={{ scale: 0 }}
          animate={idle ? { scale: [1, 1.1, 1] } : { scale: [0, 1.15, 1] }}
          transition={
            idle
              ? { duration: 1.088, repeat: Infinity, ease: "easeInOut" }
              : { delay: T.dot, duration: 0.34, times: [0, 0.6, 1], ease: EASE_OUT }
          }
        />
      </motion.g>

      {/* ---------- "it" — brush reveal ---------- */}
      <g mask={`url(#it-mask-${uid})`}>
        <path d={PATHS.i} fill={red} />
        <path d={PATHS.t} fill={red} />
      </g>

      {/* ---------- ® ---------- */}
      <motion.path
        d={PATHS.reg}
        fill={grey}
        fillRule="evenodd"
        style={box()}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: T.reg, duration: 0.238, ease: EASE_OUT }}
      />
    </svg>
  )
}
