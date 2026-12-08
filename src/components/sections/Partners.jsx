import { motion, useReducedMotion } from "framer-motion"
import { SectionHead } from "@/components/fx/Section"

/*
  Partners: logo cards on the inside of a slowly turning 3D ring (desktop),
  a sliding marquee on small screens. Logos rest in greyscale and show their
  colours on hover; hovering pauses the ring.
*/

const PARTNERS = [
  { src: "/partners/mra.webp", name: "Microcredit Regulatory Authority" },
  { src: "/partners/cashwell.webp", name: "CashWell Micro-Credit Enterprise" },
  { src: "/partners/halal-flex.webp", name: "Halal Flex" },
  { src: "/partners/kinmu.webp", name: "Kinmu International" },
  { src: "/partners/olala-pay.webp", name: "Olala Pay" },
  { src: "/partners/badabon.webp", name: "Badabon Sangho" },
  { src: "/partners/momo-emi.webp", name: "Momo EMI" },
  { src: "/partners/agus.webp", name: "AGUS" },
  { src: "/partners/amus.webp", name: "AMUS" },
  { src: "/partners/ambala-foundation.webp", name: "Ambala Foundation" },
  { src: "/partners/agrani.webp", name: "Agrani Development Society" },
  { src: "/partners/dus.webp", name: "Dip Unnayan Sangstha" },
]

const CARD_W = 250
const CARD_H = 150
const GAP = 64
const STEP = 360 / PARTNERS.length
const RADIUS = Math.round((CARD_W + GAP) / (2 * Math.tan(Math.PI / PARTNERS.length)))

function Logo({ p, className = "" }) {
  return (
    <div
      className={
        "group/logo relative overflow-hidden rounded-2xl bg-white p-6 shadow-[0_24px_44px_-30px_rgb(13_15_26/0.5),inset_0_1px_0_rgb(255_255_255)] ring-1 ring-ink/[0.07] transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgb(235_35_38/0.45)] " + className
      }
      style={{ width: CARD_W, height: CARD_H }}
      title={p.name}
    >
      {/* fixed logo box so every logo stays inside its card */}
      <img
        src={p.src}
        alt={p.name}
        loading="lazy"
        className="size-full object-contain opacity-75 grayscale transition-[filter,opacity,scale] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/logo:scale-105 group-hover/logo:opacity-100 group-hover/logo:grayscale-0"
      />
    </div>
  )
}

export default function Partners() {
  const reduce = useReducedMotion()
  return (
    <section id="partners" className="relative scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f6f5f3_100%)] py-28 sm:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
        <SectionHead
          index={2}
          label="Partners"
          lines={["Trusted by", { text: "our partners.", accent: true }]}
          intro="Microfinance institutions, NGOs and growing businesses that run on software we built and support."
          align="split"
        />
      </div>

      {/* desktop: 3D ring */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-6 hidden h-[440px] md:block [perspective:1300px] [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
      >
        {/* soft floor shadow under the ring */}
        <div className="absolute bottom-6 left-1/2 h-16 w-[80%] -translate-x-1/2 rounded-[50%] bg-ink/[0.07] blur-2xl" />
        <div className="absolute top-[56%] left-1/2" style={{ transformStyle: "preserve-3d", transform: "translateZ(260px) rotateX(-5deg)" }}>
          <div
            className="relative motion-safe:animate-[ring_48s_linear_infinite] hover:[animation-play-state:paused]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {PARTNERS.map((p, i) => (
              <div
                key={p.name}
                className="absolute [backface-visibility:hidden]"
                style={{
                  left: -CARD_W / 2,
                  top: -CARD_H / 2,
                  // concave: cards sit on the far side of the ring, facing the viewer
                  transform: `rotateY(${i * STEP}deg) translateZ(${-RADIUS}px)`,
                }}
              >
                {/* glossy floor reflection */}
                <Logo p={p} className="[-webkit-box-reflect:below_14px_linear-gradient(transparent_55%,rgb(255_255_255/0.28))]" />
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* mobile: marquee */}
      <div className="mt-12 overflow-hidden md:hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="flex w-max gap-4 motion-safe:animate-[marquee_40s_linear_infinite]">
          {[...PARTNERS, ...PARTNERS].map((p, i) => (
            <Logo key={i} p={p} className="shrink-0 scale-90" />
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center px-5">
        <span className="flex items-center gap-3 rounded-full bg-white py-2 pr-5 pl-2 text-sm text-ink/60 shadow-[0_14px_30px_-20px_rgb(13_15_26/0.45)] ring-1 ring-ink/5">
          <span className="flex -space-x-2">
            {PARTNERS.slice(0, 4).map((p) => (
              <img key={p.name} src={p.src} alt="" className="size-8 rounded-full bg-white object-contain p-1 ring-2 ring-white" />
            ))}
          </span>
          <span>
            <span className="font-semibold text-ink">{PARTNERS.length} organisations</span> and counting
          </span>
        </span>
      </div>
    </section>
  )
}
