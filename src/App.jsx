import { useState } from "react"
import { MotionConfig } from "framer-motion"
import { ScrollProgress } from "@/components/fx"
import { useSmoothScroll } from "@/components/fx/premium"
import Preloader from "@/components/preloader/Preloader"
import Navbar from "@/components/sections/Navbar"
import Hero from "@/components/sections/Hero"
import Showreel from "@/components/sections/Showreel"
import Services from "@/components/sections/Services"
import Statement from "@/components/sections/Statement"
import Partners from "@/components/sections/Partners"
import Process from "@/components/sections/Process"
import Products from "@/components/sections/Products"
import Gallery from "@/components/sections/Gallery"
import Contact from "@/components/sections/Contact"
import Footer from "@/components/sections/Footer"

export default function App() {
  const [ready, setReady] = useState(false)
  const [navReady, setNavReady] = useState(false)
  useSmoothScroll()

  return (
    <MotionConfig reducedMotion="user">
      <Preloader onNav={() => setNavReady(true)} onDone={() => setReady(true)} />
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar ready={navReady} />
      <main id="main">
        <Hero ready={ready} />
        <Showreel />
        <Statement />
        <Services />
        <Partners />
        <Process />
        <Products />
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
