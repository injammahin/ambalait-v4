import { useMemo, useRef } from "react"
import * as THREE from "three"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer, RoundedBox } from "@react-three/drei"

/*
  Glossy object cluster for the hero.
  Every object floats around a home position, spins slowly, and is pushed away
  from the pointer, then springs back. Lighting is procedural (Lightformers), so
  nothing is fetched from the network.
*/

const BLUE = "#eb2326"
const INK = "#0d0f1a"
const WHITE = "#f4f6fb"

const SHAPES = [
  // [type, position, scale, material]
  // Laid out in the open space above the headline and down the right edge,
  // so nothing dark drifts behind the text, the paragraph or the logo.
  // Dark pieces (ink + the glass knot, which reads dark) are held in a tight
  // box above the headline; red and white ones may drift over the text.
  ["glass", [0.3, 1.75, 0.8], 0.9, "glass"],
  ["sphere", [-3.6, 1.6, -0.6], 0.8, "blue"],
  ["torus", [2.7, 1.8, -0.6], 0.75, "ink"],
  ["box", [4.6, 0.5, -0.4], 0.75, "blue"],
  ["sphere", [5.1, 2.2, 0.1], 0.62, "white"],
  ["box", [-1.9, 2.3, -1.0], 0.55, "white"],
  ["sphere", [-1.1, 1.6, -1.6], 0.4, "ink"],
  ["torus", [2.4, -0.85, 0.9], 0.5, "blue"],
  ["capsule", [6.1, -0.35, -0.8], 0.55, "white"],
  ["sphere", [-6.3, -1.5, -1.0], 0.45, "white"],
  ["capsule", [-6.1, 1.75, -1.2], 0.45, "white"],
  ["sphere", [5.4, -1.65, -0.6], 0.4, "blue"],
]


function Material({ kind, dark }) {
  if (kind === "glass")
    // cheap stand-in for real glass: dark, glossy, with a rainbow sheen
    return (
      <meshPhysicalMaterial
        color={dark ? "#808285" : "#14151c"}
        roughness={0.06}
        metalness={0.5}
        clearcoat={1}
        clearcoatRoughness={0.04}
        iridescence={1}
        iridescenceIOR={1.6}
        iridescenceThicknessRange={[200, 900]}
      />
    )
  const color = kind === "blue" ? BLUE : kind === "ink" ? (dark ? "#808285" : INK) : WHITE
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={kind === "white" ? 0.25 : 0.12}
      metalness={kind === "ink" ? 0.3 : 0.05}
      clearcoat={1}
      clearcoatRoughness={0.08}
    />
  )
}

function Geometry({ type }) {
  switch (type) {
    case "torus":
      return <torusGeometry args={[0.7, 0.3, 48, 96]} />
    case "capsule":
      return <capsuleGeometry args={[0.45, 0.9, 16, 32]} />
    case "glass":
      return <torusKnotGeometry args={[0.55, 0.2, 160, 24]} />
    default:
      return <sphereGeometry args={[0.8, 64, 64]} />
  }
}

const tmp = new THREE.Vector3()

function Item({ type, home, scale, kind, i, pointer3, reduce, dark }) {
  const ref = useRef()
  const vel = useRef(new THREE.Vector3())
  const seed = i * 13.37
  const spin = useMemo(() => new THREE.Vector3(Math.sin(i * 7.1), Math.cos(i * 3.3), 0).multiplyScalar(0.18), [i])
  // how far each piece may wander from home: dark ones stay in their box,
  // light ones roam (over the text is fine), nothing rises into the nav.
  const darkPiece = kind === "ink" || kind === "glass"
  const box = darkPiece ? { x: 0.5, down: 0.3, up: 0.3 } : { x: 1.6, down: 2.2, up: 0.6 }

  useFrame((state, dt) => {
    const m = ref.current
    if (!m) return
    const t = state.clock.elapsedTime
    dt = Math.min(dt, 1 / 30)

    // slow drifting home position
    const target = tmp.set(
      home[0] + (reduce ? 0 : Math.sin(t * 0.22 + seed) * 0.2),
      home[1] + (reduce ? 0 : Math.cos(t * 0.27 + seed) * 0.18),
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
      const r = 2.2 + scale
      if (d2 < r * r) {
        const d = Math.sqrt(d2) || 0.001
        const f = ((r - d) / r) * 7 * dt
        v.x += (dx / d) * f
        v.y += (dy / d) * f
        v.z += f * 0.3
      }
    }

    // soft walls: ease back when a piece leaves its zone
    const lo = { x: home[0] - box.x, y: home[1] - box.down }
    const hi = { x: home[0] + box.x, y: home[1] + box.up }
    if (m.position.x < lo.x) v.x += (lo.x - m.position.x) * 12 * dt
    if (m.position.x > hi.x) v.x += (hi.x - m.position.x) * 12 * dt
    if (m.position.y < lo.y) v.y += (lo.y - m.position.y) * 12 * dt
    if (m.position.y > hi.y) v.y += (hi.y - m.position.y) * 12 * dt

    v.multiplyScalar(1 - 2.2 * dt) // damping
    m.position.addScaledVector(v, dt * 3)
    // hard limit so nothing ever overshoots far
    m.position.x = THREE.MathUtils.clamp(m.position.x, lo.x - 0.15, hi.x + 0.15)
    m.position.y = THREE.MathUtils.clamp(m.position.y, lo.y - 0.15, hi.y + 0.15)

    if (!reduce) {
      m.rotation.x += (spin.x + v.y * 0.15) * dt
      m.rotation.y += (spin.y + v.x * 0.15) * dt + (type === "glass" ? 0.12 * dt : 0)
    }
  })

  const mesh =
    type === "box" ? (
      <RoundedBox ref={ref} args={[1.3, 1.3, 1.3]} radius={0.28} smoothness={6} position={home} scale={scale}>
        <Material kind={kind} dark={dark} />
      </RoundedBox>
    ) : (
      <mesh ref={ref} position={home} scale={scale} rotation={[i * 0.6, i * 0.3, 0]}>
        <Geometry type={type} />
        <Material kind={kind} dark={dark} />
      </mesh>
    )
  return mesh
}

function Cluster({ reduce, compact, dark, count }) {
  const group = useRef()
  const pointer3 = useRef({ x: 0, y: 0, active: false })
  const { viewport } = useThree()
  const fit = Math.min(1, viewport.width / 14)

  useFrame((state, dt) => {
    // pointer → world (z = 0 plane)
    const p = state.pointer
    pointer3.current.x = (p.x * viewport.width) / 2 / fit
    pointer3.current.y = (p.y * viewport.height) / 2 / fit
    if (p.x !== 0 || p.y !== 0) pointer3.current.active = true

    if (group.current && !reduce) {
      // subtle, slow whole-scene parallax
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, p.x * 0.1, 1.2, dt)
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -p.y * 0.06, 1.2, dt)
    }
  })

  const list = SHAPES.slice(0, compact ? Math.min(9, count) : count)
  return (
    <group ref={group} scale={fit}>
      {list.map(([type, home, scale, kind], i) => (
        <Item key={i} i={i} type={type} home={home} scale={scale} kind={kind} pointer3={pointer3} reduce={reduce} dark={dark} />
      ))}
    </group>
  )
}

export default function HeroScene({ eventSource, reduce = false, paused = false, dark = false, count = SHAPES.length }) {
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
      <Cluster reduce={reduce} compact={compact} dark={dark} count={count} />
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
