import { useRef } from "react"
import * as THREE from "three"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer } from "@react-three/drei"
import { LOGOS } from "./TechLogos"

/*
  2.5D tech logos for the hero (see TechLogos.jsx).
  Every object floats around a home position, sways gently, and is pushed away
  from the pointer, then springs back. Lighting is procedural (Lightformers), so
  nothing is fetched from the network.
*/

const SHAPES = [
  // [logo, position, scale, colour (generic icons only), keep-in-zone, enters-from]
  // Pieces marked true stay in a tight box above the headline;
  // the rest may drift. Nothing rises into the nav.
  ["react", [1.4, 0.9, 0.2], 0.62, null, true, "right"],
  ["git", [-1.0, 2.35, -0.6], 0.5, null, true, "top"],
  ["mysql", [1.9, 2.05, -0.4], 0.68, null, true, "top"],
  ["laravel", [4.9, 1.65, 0.1], 0.58, null, true, "right"],
  ["chart", [4.4, 0.85, -0.4], 0.58, "red", false, "right"],
  ["node", [6.2, 0.2, -0.8], 0.58, null, false, "right"],
  ["chat", [2.7, 0.15, 0.6], 0.5, "#25d366", false, "right"],
]


// phones: two neat rows across the top, in world units (no extra scaling)
const SHAPES_MOBILE = [
  ["react", [-0.95, 2.0, 0.2], 0.36, null, true, "top"],
  ["mysql", [0.05, 2.05, -0.2], 0.4, null, true, "top"],
  ["laravel", [1.0, 1.95, 0.1], 0.34, null, true, "right"],
  ["git", [-1.1, 1.4, -0.2], 0.3, null, true, "top"],
  ["chat", [-0.38, 1.38, 0.3], 0.32, "#25d366", true, "right"],
  ["chart", [0.38, 1.4, -0.2], 0.32, "red", true, "right"],
  ["node", [1.1, 1.38, -0.3], 0.32, null, true, "right"],
]

const tmp = new THREE.Vector3()

const easeOut = (x) => 1 - Math.pow(1 - x, 4) // soft landing, no overshoot

function Item({ type, home, scale, kind, zone, from, i, pointer3, reduce, dark, intro, tight }) {
  const ref = useRef()
  const vel = useRef(new THREE.Vector3())
  const seed = i * 13.37
  // how far each piece may wander from home: dark ones stay in their box,
  // light ones roam (over the text is fine), nothing rises into the nav.
  const darkPiece = zone
  const box = tight ? { x: 0.12, down: 0.15, up: 0.12 } : darkPiece ? { x: 0.5, down: 0.3, up: 0.3 } : { x: 1.6, down: 2.2, up: 0.6 }

  useFrame((state, dt) => {
    const m = ref.current
    if (!m) return
    const t = performance.now() / 1000 // continuous across pauses
    dt = Math.min(dt, 1 / 30)

    // entrance: fly in from the top or the right, spinning into place
    if (!reduce && intro.current.t0 === null) {
      m.visible = false
      return
    }
    m.visible = true
    if (!reduce) {
      // real time, not the canvas clock (which restarts at 0 whenever the paused canvas resumes)
      const p = Math.min(1, Math.max(0, (performance.now() / 1000 - intro.current.t0 - 0.28 * i) / 2.8))
      if (p < 1) {
        const e = easeOut(p)
        const sx = from === "right" ? home[0] + 6 : home[0] + 0.8
        const sy = from === "top" ? home[1] + 3.5 : home[1] + 0.6
        m.position.set(sx + (home[0] - sx) * e, sy + (home[1] - sy) * e, home[2])
        m.rotation.set(0, 0, (from === "right" ? -1 : 1) * (1 - e) * Math.PI * 0.5)
        vel.current.set(0, 0, 0)
        return
      }
    }

    // slow drifting home position
    const target = tmp.set(
      home[0] + (reduce ? 0 : Math.sin(t * 0.22 + seed) * (tight ? 0.06 : 0.2)),
      home[1] + (reduce ? 0 : Math.cos(t * 0.27 + seed) * (tight ? 0.08 : 0.18)),
      home[2]
    )

    // soft spring toward home
    const v = vel.current
    v.x += (target.x - m.position.x) * 1.4 * dt
    v.y += (target.y - m.position.y) * 1.4 * dt
    v.z += (target.z - m.position.z) * 1.4 * dt

    // gentle pointer repulsion (only once the pointer has really moved)
    if (!reduce && pointer3.current.active) {
      const dx = m.position.x - pointer3.current.x
      const dy = m.position.y - pointer3.current.y
      const d2 = dx * dx + dy * dy
      const r = 1.8 + scale
      if (d2 < r * r) {
        const d = Math.sqrt(d2) || 0.001
        const f = ((r - d) / r) * ((r - d) / r) * 2.2 * dt // eased: gentle near the edge
        v.x += (dx / d) * f
        v.y += (dy / d) * f
        v.z += f * 0.3
      }
    }

    // soft walls: ease back when a piece leaves its zone
    const lo = { x: home[0] - box.x, y: home[1] - box.down }
    const hi = { x: home[0] + box.x, y: home[1] + box.up }
    if (m.position.x < lo.x) v.x += (lo.x - m.position.x) * 5 * dt
    if (m.position.x > hi.x) v.x += (hi.x - m.position.x) * 5 * dt
    if (m.position.y < lo.y) v.y += (lo.y - m.position.y) * 5 * dt
    if (m.position.y > hi.y) v.y += (hi.y - m.position.y) * 5 * dt

    v.multiplyScalar(1 - 3 * dt) // damping
    m.position.addScaledVector(v, dt * 2)
    // hard limit so nothing ever overshoots far
    const slack = tight ? 0.05 : 0.35
    m.position.x = THREE.MathUtils.clamp(m.position.x, lo.x - slack, hi.x + slack)
    m.position.y = THREE.MathUtils.clamp(m.position.y, lo.y - slack, hi.y + slack)

    if (!reduce) {
      // 2.5D: logos face the viewer with only a slight tilt
      m.rotation.x = THREE.MathUtils.damp(m.rotation.x, Math.sin(t * 0.3 + seed) * 0.1 - v.y * 0.06, 2, dt)
      m.rotation.y = THREE.MathUtils.damp(m.rotation.y, Math.sin(t * 0.25 + seed * 1.3) * 0.22 + v.x * 0.06, 2, dt)
      m.rotation.z = THREE.MathUtils.damp(m.rotation.z, Math.sin(t * 0.2 + seed) * 0.06, 2, dt)
    }
  })

  const Icon = LOGOS[type]
  return (
    <group ref={ref} position={home} scale={[scale, scale, scale * 0.5]}>
      <Icon kind={kind} dark={dark} reduce={reduce} />
    </group>
  )
}

function Cluster({ reduce, compact, dark, count, play }) {
  const intro = useRef({ t0: null })
  const group = useRef()
  const pointer3 = useRef({ x: 0, y: 0, active: false })
  const { viewport } = useThree()
  // portrait phones get their own layout at full size; wider screens scale the desktop layout
  const phone = compact && viewport.width < viewport.height
  const fit = phone ? 1 : Math.min(1, viewport.width / 14)

  useFrame((state, dt) => {
    // pointer → world (z = 0 plane)
    const p = state.pointer
    if (play && intro.current.t0 === null) intro.current.t0 = performance.now() / 1000
    pointer3.current.x = (p.x * viewport.width) / 2 / fit
    pointer3.current.y = (p.y * viewport.height) / 2 / fit
    if (p.x !== 0 || p.y !== 0) pointer3.current.active = true

    if (group.current && !reduce) {
      // subtle, slow whole-scene parallax
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, p.x * 0.1, 1.2, dt)
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -p.y * 0.06, 1.2, dt)
    }
  })

  const list = phone ? SHAPES_MOBILE : SHAPES.slice(0, count)
  return (
    <group ref={group} scale={fit}>
      {list.map(([type, home, scale, kind, zone, from], i) => (
        <Item key={i} i={i} type={type} home={home} scale={scale * 0.72} kind={kind} zone={zone} from={from} intro={intro} tight={phone} pointer3={pointer3} reduce={reduce} dark={dark} />
      ))}
    </group>
  )
}

export default function HeroScene({ eventSource, reduce = false, paused = false, dark = false, count = SHAPES.length, play = true }) {
  const compact = typeof window !== "undefined" && window.innerWidth < 768
  return (
    <Canvas
      eventSource={eventSource}
      eventPrefix="client"
      frameloop={paused ? "never" : "always"}
      dpr={[1, compact ? 1.25 : 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 10], fov: 35 }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 6, 6]} intensity={2.2} />
      <directionalLight position={[-6, -2, 3]} intensity={0.6} color="#ffc2b8" />
      <Cluster reduce={reduce} compact={compact} dark={dark} count={count} play={play} />
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
          <Lightformer form="ring" color="#ff6b5b" intensity={6} onUpdate={(self) => self.lookAt(0, 0, 0)} position={[10, 10, 0]} scale={10} />
        </group>
      </Environment>
    </Canvas>
  )
}
