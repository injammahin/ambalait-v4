import { motion, useReducedMotion } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCalendarCheck, faComments, faEnvelope, faLocationDot, faPaperPlane, faPhone } from "@fortawesome/free-solid-svg-icons"

/*
  2.5D contact tiles for the footer's "Let's talk": email, chat, phone, book a
  call, send and location. Each tile has a solid edge for depth, a tilt, and
  floats on its own rhythm.
*/

const STYLES = {
  red: "bg-gradient-to-br from-[#ff4a3d] to-[#d9161d] text-white [--edge:#8f1015]",
  white: "bg-gradient-to-br from-white to-[#e9e9ec] text-[#1d1d1f] [--edge:#a9a9ae]",
  dark: "bg-gradient-to-br from-[#34353a] to-[#1f2024] text-white [--edge:#0b0b0c]",
}

const TILES = [
  { icon: faEnvelope, style: "red", size: 92, pos: "top-[14%] left-[10%]", tilt: -8, dur: 7 },
  { icon: faComments, style: "white", size: 76, pos: "top-[8%] left-[44%]", tilt: 6, dur: 8 },
  { icon: faPhone, style: "dark", size: 64, pos: "top-[20%] right-[14%]", tilt: 10, dur: 6.5 },
  { icon: faCalendarCheck, style: "white", size: 70, pos: "top-[52%] left-[26%]", tilt: -5, dur: 7.5 },
  { icon: faPaperPlane, style: "red", size: 72, pos: "top-[48%] right-[24%]", tilt: 8, dur: 8.5 },
  { icon: faLocationDot, style: "dark", size: 56, pos: "top-[70%] right-[14%]", tilt: -10, dur: 6 },
]

export default function ContactIcons({ className = "" }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      className={"pointer-events-none [perspective:1000px] " + className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="relative size-full" style={{ transformStyle: "preserve-3d", transform: "rotateX(14deg) rotateY(-18deg)" }}>
        {TILES.map((t, i) => (
          <motion.div
            key={i}
            className={"absolute " + t.pos}
            variants={{
              hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 60, scale: 0.7 },
              show: { opacity: 1, y: 0, scale: 1, transition: { duration: 1.4, delay: 0.15 * i, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            <div className="motion-safe:animate-[float_var(--d)_ease-in-out_infinite]" style={{ "--d": `${t.dur}s`, animationDelay: `${-i * 1.3}s` }}>
              <div
                className={"grid place-items-center rounded-[26%] " + STYLES[t.style]}
                style={{
                  width: t.size,
                  height: t.size,
                  fontSize: t.size * 0.36,
                  transform: `rotate(${t.tilt}deg)`,
                  boxShadow: "0 9px 0 var(--edge), 0 30px 40px -18px rgb(0 0 0 / 0.7), inset 0 1px 0 rgb(255 255 255 / 0.35)",
                }}
              >
                <FontAwesomeIcon icon={t.icon} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
