import { useEffect, useRef, useState } from "react"
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"

/*
  2.5D coding scene for "What we build": a tilted editor that types code,
  a terminal card layered behind it, and a floating </> badge in front.
  Layers drift apart slightly as the section scrolls in.
*/

const C = { kw: "#ff5c57", fn: "#ffb86c", str: "#7ee787", key: "#79c0ff", txt: "#e6e6e9", dim: "#6e7079" }

// each line: [text, colour] tokens
const CODE = [
  [["const", C.kw], [" project ", C.txt], ["=", C.dim], [" build", C.fn], ["({", C.dim]],
  [["  type", C.key], [": ", C.dim], ['"ERP"', C.str], [",", C.dim]],
  [["  users", C.key], [": ", C.dim], ["2400", C.fn], [",", C.dim]],
  [["  support", C.key], [": ", C.dim], ['"always"', C.str], [",", C.dim]],
  [["})", C.dim]],
  [["", C.txt]],
  [["await", C.kw], [" project", C.txt], [".", C.dim], ["launch", C.fn], ["()", C.dim]],
]
const TOTAL = CODE.reduce((n, l) => n + l.reduce((m, [t]) => m + t.length, 0) + 1, 0)

function useTyping(active, reduce) {
  const [n, setN] = useState(reduce ? TOTAL : 0)
  useEffect(() => {
    if (reduce || !active) return
    let i = 0
    let id
    const tick = () => {
      i = i > TOTAL ? 0 : i + 1
      setN(i)
      // short pause at each line end, long pause when done, then type again
      id = setTimeout(tick, i > TOTAL ? 3000 : i === 0 ? 500 : 42)
    }
    id = setTimeout(tick, 400)
    return () => clearTimeout(id)
  }, [active, reduce])
  return n
}

function Code({ shown }) {
  let start = 0
  return (
    <pre className="font-mono text-[11.5px] leading-[1.75]">
      {CODE.map((line, li) => {
        const len = line.reduce((m, [t]) => m + t.length, 0)
        let left = Math.max(0, shown - start)
        const caret = shown >= start && shown <= start + len && shown < TOTAL
        start += len + 1
        return (
          <div key={li} className="flex">
            <span className="mr-3 w-3 text-right text-white/20">{li + 1}</span>
            <span>
              {line.map(([t, color], k) => {
                const take = Math.min(t.length, left)
                left -= take
                return take ? (
                  <span key={k} style={{ color }}>
                    {t.slice(0, take)}
                  </span>
                ) : null
              })}
              {caret && <span className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-[#ff5c57]" />}
            </span>
          </div>
        )
      })}
    </pre>
  )
}

export default function CodeWindow({ className = "" }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.3 })
  const shown = useTyping(inView, reduce)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] })
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 20 })
  const backX = useTransform(p, [0, 1], [30, 110])
  const backY = useTransform(p, [0, 1], [-20, -78])
  const badgeY = useTransform(p, [0, 1], [30, 0])

  return (
    <div ref={ref} aria-hidden="true" className={"pointer-events-none select-none [perspective:1100px] " + className}>
      <div className="animate-[float_7s_ease-in-out_infinite]" style={{ transformStyle: "preserve-3d" }}>
      <div className="relative" style={{ transformStyle: "preserve-3d", transform: "rotateY(-22deg) rotateX(12deg) rotateZ(2deg)" }}>
        {/* terminal, behind */}
        <motion.div
          style={reduce ? { x: 110, y: -78 } : { x: backX, y: backY, z: -60 }}
          className="absolute top-0 left-0 w-[250px] rounded-2xl border border-ink/10 bg-white p-4 shadow-[0_30px_60px_-30px_rgb(13_15_26/0.45)]"
        >
          <div className="font-mono text-[11px] leading-[1.8] text-ink/70">
            <p>
              <span className="text-cobalt-bright">$</span> npm run deploy
            </p>
            <p className="text-ink/45">building… 128 modules</p>
            <p>
              <span className="text-[#22a559]">✓</span> live in 2.1s
            </p>
          </div>
        </motion.div>

        {/* editor, front */}
        <div className="relative w-[320px] overflow-hidden rounded-2xl bg-[#17181c] shadow-[0_50px_80px_-30px_rgb(13_15_26/0.6),0_0_0_1px_rgb(255_255_255/0.06)_inset]">
          <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-3 font-mono text-[10px] text-white/35">project.js</span>
          </div>
          <div className="h-[170px] px-4 py-3">
            <Code shown={shown} />
          </div>
        </div>

        {/* badge, in front */}
        <motion.div
          style={reduce ? undefined : { y: badgeY, z: 50 }}
          className="absolute -bottom-6 -left-8 grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-[#ff4a3d] to-[#d9161d] font-mono text-lg font-bold text-white shadow-[0_8px_0_#a3141a,0_24px_40px_-16px_rgb(235_35_38/0.6)]"
        >
          {"</>"}
        </motion.div>
      </div>
      </div>
    </div>
  )
}
