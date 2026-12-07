import { useMemo, useRef } from "react"
import * as THREE from "three"
import { Canvas, useFrame } from "@react-three/fiber"
import { Environment, Lightformer } from "@react-three/drei"

/*
  Three glossy clocks — Dhaka, London, Accra — in the hero's red / white / black
  material language. Hands show each office's real local time.
*/

const RED = "#eb2326"
const INK = "#0d0f1a"
const WHITE = "#f7f7f9"

const CLOCKS = [
  { tz: "Asia/Dhaka", face: RED, mark: "#ffffff", hand: "#ffffff", second: INK, pos: [-1.05, 0.1, 0.6], size: 1.12 },
  { tz: "Europe/London", face: WHITE, mark: INK, hand: INK, second: RED, pos: [1.5, 1.3, -0.3], size: 0.82 },
  { tz: "Africa/Accra", face: INK, mark: "#ffffff", hand: "#ffffff", second: RED, pos: [1.3, -1.3, 0.2], size: 0.76 },
]

// Offset of a time zone from UTC, in ms (computed once).
function tzOffset(tz) {
  const d = new Date()
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value])
  )
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  return Math.round((asUTC - d.getTime()) / 60000) * 60000
}

const glossy = (color, extra = {}) => (
  <meshPhysicalMaterial color={color} roughness={0.16} metalness={0.05} clearcoat={1} clearcoatRoughness={0.05} {...extra} />
)

function Hand({ length, width, color, depth, handRef }) {
  // geometry shifted so it rotates around its base
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(width, length, 0.04)
    g.translate(0, length / 2 - 0.08, 0)
    return g
  }, [length, width])
  return (
    <mesh ref={handRef} geometry={geo} position={[0, 0, depth]}>
      {glossy(color)}
    </mesh>
  )
}

function Clock({ c, i, reduce }) {
  const group = useRef()
  const h = useRef()
  const m = useRef()
  const s = useRef()
  const offset = useMemo(() => tzOffset(c.tz), [c.tz])
  const T = 0.32 // face thickness

  useFrame((state, dt) => {
    const t = new Date(Date.now() + offset)
    const sec = t.getUTCSeconds() + t.getUTCMilliseconds() / 1000
    const min = t.getUTCMinutes() + sec / 60
    const hr = (t.getUTCHours() % 12) + min / 60
    s.current.rotation.z = -(sec / 60) * Math.PI * 2
    m.current.rotation.z = -(min / 60) * Math.PI * 2
    h.current.rotation.z = -(hr / 12) * Math.PI * 2

    if (reduce) return
    const e = state.clock.elapsedTime
    const g = group.current
    g.position.y = c.pos[1] + Math.sin(e * 0.8 + i * 2) * 0.08
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, state.pointer.x * 0.45 + Math.sin(e * 0.5 + i) * 0.08, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -state.pointer.y * 0.35, 3, dt)
  })

  const front = T / 2
  return (
    <group ref={group} position={c.pos} scale={c.size}>
      {/* body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, T, 96]} />
        {glossy(c.face)}
      </mesh>
      {/* rim */}
      <mesh position={[0, 0, front - 0.02]}>
        <torusGeometry args={[1, 0.05, 24, 120]} />
        {glossy(c.face === WHITE ? RED : WHITE)}
      </mesh>
      {/* hour marks */}
      {Array.from({ length: 12 }).map((_, k) => {
        const a = (k / 12) * Math.PI * 2
        const long = k % 3 === 0
        return (
          <mesh key={k} position={[Math.sin(a) * 0.8, Math.cos(a) * 0.8, front + 0.01]} rotation={[0, 0, -a]}>
            <boxGeometry args={[long ? 0.06 : 0.035, long ? 0.18 : 0.1, 0.03]} />
            {glossy(c.mark)}
          </mesh>
        )
      })}
      <Hand handRef={h} length={0.5} width={0.08} color={c.hand} depth={front + 0.03} />
      <Hand handRef={m} length={0.72} width={0.055} color={c.hand} depth={front + 0.06} />
      <Hand handRef={s} length={0.82} width={0.02} color={c.second} depth={front + 0.09} />
      <mesh position={[0, 0, front + 0.11]}>
        <sphereGeometry args={[0.06, 24, 24]} />
        {glossy(c.second)}
      </mesh>
    </group>
  )
}

function Bits({ reduce }) {
  // small floating accents, same as the hero
  const refs = useRef([])
  const bits = [
    { p: [-2.2, 1.8, -1], r: 0.2, c: INK },
    { p: [0.1, 2.3, -1.4], r: 0.16, c: RED },
    { p: [-0.2, -2.2, 0.4], r: 0.2, c: WHITE },
    { p: [2.55, 0.1, -1], r: 0.14, c: RED },
  ]
  useFrame(({ clock }) => {
    if (reduce) return
    refs.current.forEach((m, i) => m && (m.position.y = bits[i].p[1] + Math.sin(clock.elapsedTime * 0.9 + i) * 0.15))
  })
  return bits.map((b, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)} position={b.p}>
      <sphereGeometry args={[b.r, 32, 32]} />
      {glossy(b.c)}
    </mesh>
  ))
}

export default function ClocksScene({ eventSource, reduce = false, paused = false }) {
  return (
    <Canvas
      eventSource={eventSource}
      eventPrefix="client"
      frameloop={paused ? "never" : "always"}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 9], fov: 38 }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} />
      <directionalLight position={[-5, -2, 3]} intensity={0.5} color="#ffd9d2" />
      {CLOCKS.map((c, i) => (
        <Clock key={c.tz} c={c} i={i} reduce={reduce} />
      ))}
      <Bits reduce={reduce} />
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
          <Lightformer form="ring" color="#ff6b5b" intensity={3} onUpdate={(self) => self.lookAt(0, 0, 0)} position={[10, 10, 0]} scale={10} />
        </group>
      </Environment>
    </Canvas>
  )
}
