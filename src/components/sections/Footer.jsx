import { Suspense, lazy, useRef } from "react"
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { nav, services, socials, contact } from "@/data/site"
import { RollText } from "@/components/fx/premium"

const HeroScene = lazy(() => import("@/components/three/HeroScene"))

export default function Footer() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const y = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"])
  const visible = useInView(ref, { margin: "100px" })

  return (
    <footer ref={ref} className="relative overflow-hidden bg-[radial-gradient(90%_70%_at_70%_20%,#3a1416_0%,#1a1213_45%,#0e0c0d_100%)] text-white">
      {/* glossy shapes behind the call to action */}
      <div className="absolute top-0 right-0 h-[58vh] w-full opacity-90 lg:w-[55%] [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
        <Suspense fallback={null}>
          <HeroScene eventSource={ref} dark count={8} reduce={!!reduce} paused={!visible} />
        </Suspense>
      </div>
      <motion.div style={reduce ? undefined : { y }} className="pointer-events-none relative mx-auto max-w-[1400px] px-5 pt-40 pb-8 sm:px-10 [&_a]:pointer-events-auto">
        <p className="text-sm text-white/60">(07) Have a project in mind?</p>
        <a href="#contact" className="group mt-4 inline-flex items-center gap-6">
          <span className="text-[13vw] leading-[0.9] font-bold tracking-[-0.06em] sm:text-[9vw]">
            <RollText>Let’s talk</RollText>
          </span>
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-cobalt-bright text-2xl transition-transform duration-500 group-hover:rotate-[-45deg] sm:size-24 sm:text-4xl">
            →
          </span>
        </a>

        <div className="mt-24 grid gap-12 border-t border-white/10 pt-12 text-sm md:grid-cols-4">
          <div>
            <p className="text-white/40">Email</p>
            <a href={`mailto:${contact.email}`} className="group mt-3 inline-block text-lg font-semibold">
              <RollText>{contact.email}</RollText>
            </a>
            <p className="mt-6 text-white/40">Address</p>
            <p className="mt-3 text-white/80">{contact.address}</p>
          </div>
          <nav aria-label="Services">
            <h2 className="font-sans text-sm font-normal tracking-normal text-white/40">Services</h2>
            <ul className="mt-3 space-y-2">
              {services.map((s) => (
                <li key={s.id}>
                  <a href="#build" className="group text-white/85 hover:text-white">
                    <RollText>{s.title}</RollText>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Company">
            <h2 className="font-sans text-sm font-normal tracking-normal text-white/40">Company</h2>
            <ul className="mt-3 space-y-2">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="group text-white/85 hover:text-white">
                    <RollText>{n.label}</RollText>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="font-sans text-sm font-normal tracking-normal text-white/40">Follow</h2>
            <div className="mt-3 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-all duration-300 hover:-translate-y-1 hover:border-cobalt-bright hover:bg-cobalt-bright hover:text-white"
                >
                  <FontAwesomeIcon icon={s.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <span>© {new Date().getFullYear()} Ambala IT. All rights reserved.</span>
          <span>Photography from Unsplash</span>
        </div>
      </motion.div>
    </footer>
  )
}
