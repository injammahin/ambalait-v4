import { useEffect, useState } from "react"
import { animate, useMotionValue } from "framer-motion"

/**
 * Tracks real page-load progress without re-rendering on every tick.
 *
 * In a React SPA, window "load" often fires BEFORE images rendered by React
 * have downloaded. So we:
 *   1. wait for window "load"
 *   2. then wait for every eager <img> on the page + web fonts
 *      (lazy images below the fold would never load here, so they're skipped)
 *   3. give up after `maxWait` ms so a broken image never blocks the site
 * A gentle "trickle" keeps the bar moving in between.
 *
 * Returns { progress: MotionValue<0..1>, isLoaded: boolean }
 */
export function usePageLoad({ maxWait = 3000 } = {}) {
  const progress = useMotionValue(0)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    let anim
    let trickle = 0.08
    let realRatio = 0

    const push = (target) => {
      if (cancelled || target <= progress.get()) return
      anim?.stop()
      anim = animate(progress, target, { duration: 0.4, ease: "easeOut" })
    }
    const update = () => push(Math.min(0.92, Math.max(trickle, realRatio * 0.92)))

    const trickleId = setInterval(() => {
      trickle += (0.85 - trickle) * 0.07
      update()
    }, 250)

    const windowLoaded = new Promise((resolve) => {
      if (document.readyState === "complete") resolve()
      else window.addEventListener("load", resolve, { once: true })
    })

    const waitForAssets = () => {
      const pending = Array.from(document.images).filter((img) => !img.complete && img.loading !== "lazy")
      const total = pending.length + 1 // +1 for fonts
      let done = 0
      const markDone = () => {
        done += 1
        realRatio = done / total
        update()
      }

      const tasks = pending.map((img) =>
        new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true })
          img.addEventListener("error", resolve, { once: true })
        }).then(markDone)
      )
      tasks.push((document.fonts?.ready ?? Promise.resolve()).then(markDone))

      const timeout = new Promise((resolve) => setTimeout(resolve, maxWait))
      return Promise.race([Promise.all(tasks), timeout])
    }

    windowLoaded
      // one frame so React has painted its images into the DOM
      .then(() => new Promise((r) => requestAnimationFrame(() => r())))
      .then(waitForAssets)
      .then(() => {
        if (cancelled) return
        clearInterval(trickleId)
        anim?.stop()
        animate(progress, 1, { duration: 0.35, ease: "easeOut" }).then(() => {
          if (!cancelled) setIsLoaded(true)
        })
      })

    return () => {
      cancelled = true
      clearInterval(trickleId)
      anim?.stop()
    }
  }, [maxWait, progress])

  return { progress, isLoaded }
}
