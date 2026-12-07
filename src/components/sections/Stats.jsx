import { Suspense, lazy, useEffect, useRef, useState } from "react"
import { motion, useInView, useReducedMotion } from "framer-motion"
import { Counter } from "@/components/fx"
import { SectionHead } from "@/components/fx/Section"
import { offices } from "@/data/site"

const ClocksScene = lazy(() => import("@/components/three/ClocksScene"))

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

const stats = [
  { to: 3, suffix: "", label: "Offices across three continents" },
  { to: 4, suffix: "", label: "Products we build and run ourselves" },
  { to: 2, suffix: "wk", label: "Sprints, each ending in a live demo" },
  { to: 1, suffix: "d", label: "To reply to every new enquiry" },
]

export default function Stats() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const visible = useInView(ref, { margin: "200px" })
  const now = useNow()

  return (
    <section ref={ref} className="overflow-hidden relative bg-[radial-gradient(110%_80%_at_75%_40%,#ffffff_0%,#f4f2f0_55%,#ebe8e5_100%)] py-28 text-ink sm:py-40">

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-10">
        <SectionHead
          index={2}
          label="Global"
          lines={["One team.", { text: "Three time zones.", accent: true }]}
          align="stack"
        />

        <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <dl className="grid grid-cols-2 gap-3">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={reduce ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.9, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="group rounded-[1.5rem] bg-white p-7 shadow-[0_20px_50px_-30px_rgb(13_15_26/0.25)] ring-1 ring-ink/5 transition-all duration-500 hover:-translate-y-1 hover:bg-ink hover:text-white sm:p-9"
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-6xl font-bold tracking-[-0.05em] sm:text-8xl">
                  <Counter to={s.to} />
                  <span className="text-gradient">{s.suffix}</span>
                </dd>
                <dd className="mt-4 text-sm text-ink/55 transition-colors duration-500 group-hover:text-white/60">{s.label}</dd>
              </motion.div>
            ))}
          </dl>

          <div className="relative aspect-square w-full">
            <Suspense fallback={null}>
              <ClocksScene eventSource={ref} reduce={!!reduce} paused={!visible} />
            </Suspense>
            <ul className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-2">
              {offices.map((o) => (
                <li key={o.tz} className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-3.5 pl-2 text-xs font-medium text-ink/75 shadow-sm ring-1 ring-ink/5">
                  <span className="size-1.5 animate-pulse-dot rounded-full bg-cobalt-bright" />
                  {o.city}
                  <span className="font-semibold text-ink tabular-nums">
                    {new Intl.DateTimeFormat("en-GB", { timeZone: o.tz, hour: "2-digit", minute: "2-digit" }).format(now)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
