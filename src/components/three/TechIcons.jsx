import { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { RoundedBox } from "@react-three/drei"

/*
  Glossy 3D tech icons for the hero, each one tied to what Ambala IT does:
  code, ERP data, cloud, analytics, devices, support, learning, e-commerce
  and security. Built from simple geometry, so nothing is downloaded.
  Every icon fits roughly inside a 1.6-unit box, like the old spheres.
*/

const RED = "#eb2326"
const INK = "#0d0f1a"
const WHITE = "#f4f6fb"
const GREY = "#a4a6ab"

export function Mat({ kind, dark }) {
  if (kind === "glass")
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
  const color = kind?.startsWith("#") ? kind : ({ red: RED, ink: dark ? "#808285" : INK, white: WHITE, grey: GREY }[kind] ?? WHITE)
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.42}
      metalness={0}
      clearcoat={0.25}
      clearcoatRoughness={0.5}
      envMapIntensity={0.55}
    />
  )
}

const EXTRUDE = { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 5, curveSegments: 32 }

function extrude(shape, opts = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { ...EXTRUDE, ...opts })
  g.center()
  return g
}

const poly = (pts) => {
  const s = new THREE.Shape()
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/* </>  — custom software */
function Code({ kind, dark }) {
  const g = useMemo(() => {
    const left = poly([[0.42, 0.72], [-0.42, 0], [0.42, -0.72], [0.42, -0.42], [-0.06, 0], [0.42, 0.42]])
    const slash = poly([[0.16, 0.85], [0.4, 0.85], [-0.16, -0.85], [-0.4, -0.85]])
    return { left: extrude(left), slash: extrude(slash) }
  }, [])
  return (
    <group scale={0.72}>
      <mesh geometry={g.left} position={[-1.0, 0, 0]}>
        <Mat kind={kind} dark={dark} />
      </mesh>
      <mesh geometry={g.slash}>
        <Mat kind={kind} dark={dark} />
      </mesh>
      <mesh geometry={g.left} position={[1.0, 0, 0]} rotation={[0, 0, Math.PI]}>
        <Mat kind={kind} dark={dark} />
      </mesh>
    </group>
  )
}

/* gear — systems, automation */
function Gear({ kind, dark, reduce }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    const teeth = 8
    const steps = teeth * 4
    for (let k = 0; k <= steps; k++) {
      const a = (k / steps) * Math.PI * 2
      const r = k % 4 === 0 || k % 4 === 1 ? 0.82 : 0.62
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      k ? s.lineTo(x, y) : s.moveTo(x, y)
    }
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.26, 0, Math.PI * 2, true)
    s.holes.push(hole)
    return extrude(s, { bevelSize: 0.04, curveSegments: 24 })
  }, [])
  useFrame((_, dt) => !reduce && ref.current && (ref.current.rotation.z += dt * 0.35))
  return (
    <mesh ref={ref} geometry={geo}>
      <Mat kind={kind} dark={dark} />
    </mesh>
  )
}

/* stacked database — ERP data */
function Database({ kind, dark }) {
  return (
    <group>
      {[-0.42, 0, 0.42].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.62, 0.62, 0.34, 48]} />
            <Mat kind={kind} dark={dark} />
          </mesh>
          <mesh position={[0.32, 0, 0.53]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <Mat kind="red" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* chat bubble with dots — support */
function Chat({ kind, dark }) {
  const geo = useMemo(() => {
    const s = roundedRect(1.6, 1.05, 0.4)
    const tail = poly([[-0.55, -0.4], [-0.75, -0.85], [-0.2, -0.5]])
    const g1 = new THREE.ExtrudeGeometry(s, EXTRUDE)
    const g2 = new THREE.ExtrudeGeometry(tail, EXTRUDE)
    const g = mergeTwo(g1, g2)
    g.center()
    return g
  }, [])
  return (
    <group>
      <mesh geometry={geo}>
        <Mat kind={kind} dark={dark} />
      </mesh>
      {[-0.38, 0, 0.38].map((x) => (
        <mesh key={x} position={[x, 0.08, 0.26]}>
          <sphereGeometry args={[0.1, 20, 20]} />
          <Mat kind="white" />
        </mesh>
      ))}
    </group>
  )
}

// tiny merge for two non-indexed-compatible extrude geometries
function mergeTwo(a, b) {
  const A = a.toNonIndexed()
  const B = b.toNonIndexed()
  const g = new THREE.BufferGeometry()
  for (const name of ["position", "normal", "uv"]) {
    const x = A.getAttribute(name)
    const y = B.getAttribute(name)
    const arr = new Float32Array(x.array.length + y.array.length)
    arr.set(x.array)
    arr.set(y.array, x.array.length)
    g.setAttribute(name, new THREE.BufferAttribute(arr, x.itemSize))
  }
  return g
}

/* bar chart — reports and analytics */
function Chart({ kind, dark }) {
  return (
    <group>
      {[
        [-0.48, 0.7],
        [0, 1.1],
        [0.48, 1.5],
      ].map(([x, h]) => (
        <RoundedBox key={x} args={[0.36, h, 0.36]} radius={0.1} smoothness={4} position={[x, h / 2 - 0.75, 0]}>
          <Mat kind={kind} dark={dark} />
        </RoundedBox>
      ))}
    </group>
  )
}

/* cloud — hosting */
function Cloud({ kind, dark }) {
  return (
    <group>
      {[
        [-0.48, -0.05, 0.4],
        [0.05, 0.22, 0.55],
        [0.52, -0.06, 0.38],
      ].map(([x, y, r]) => (
        <mesh key={x} position={[x, y, 0]}>
          <sphereGeometry args={[r, 40, 40]} />
          <Mat kind={kind} dark={dark} />
        </mesh>
      ))}
      <RoundedBox args={[1.6, 0.5, 0.72]} radius={0.24} smoothness={6} position={[0, -0.24, 0]}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
    </group>
  )
}

/* monitor with code lines — websites */
function Monitor({ kind, dark }) {
  return (
    <group>
      <RoundedBox args={[1.7, 1.1, 0.14]} radius={0.06} smoothness={4}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
      <RoundedBox args={[1.5, 0.9, 0.04]} radius={0.02} smoothness={2} position={[0, 0, 0.07]}>
        <Mat kind="red" />
      </RoundedBox>
      {[
        [-0.3, 0.25, 0.7],
        [-0.15, 0.05, 1.0],
        [-0.35, -0.15, 0.6],
      ].map(([x, y, w]) => (
        <mesh key={y} position={[x, y, 0.1]}>
          <boxGeometry args={[w, 0.08, 0.02]} />
          <Mat kind="white" />
        </mesh>
      ))}
      <mesh position={[0, -0.72, -0.02]}>
        <boxGeometry args={[0.14, 0.34, 0.1]} />
        <Mat kind={kind} dark={dark} />
      </mesh>
      <RoundedBox args={[0.75, 0.07, 0.38]} radius={0.03} smoothness={2} position={[0, -0.9, 0]}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
    </group>
  )
}

/* mouse pointer — digital products */
function Cursor({ kind, dark }) {
  const geo = useMemo(
    () => extrude(poly([[0, 0], [0, -1.15], [0.3, -0.86], [0.52, -1.32], [0.74, -1.22], [0.52, -0.77], [0.9, -0.77]])),
    []
  )
  return (
    <mesh geometry={geo} rotation={[0, 0, 0.25]}>
      <Mat kind={kind} dark={dark} />
    </mesh>
  )
}

/* graduation cap — learning platforms */
function GradCap({ kind, dark }) {
  return (
    <group rotation={[0.42, 0.5, 0]} position={[0, 0.1, 0]}>
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[0.42, 0.48, 0.55, 40]} />
        <Mat kind={kind} dark={dark} />
      </mesh>
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[0.43, 0.49, 0.12, 40]} />
        <Mat kind="red" />
      </mesh>
      <RoundedBox args={[1.25, 0.08, 1.25]} radius={0.03} smoothness={2} rotation={[0, Math.PI / 4, 0]}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
      <mesh position={[0, 0.07, 0]}>
        <sphereGeometry args={[0.09, 20, 20]} />
        <Mat kind="red" />
      </mesh>
      {/* tassel: cord across the board, then hanging over the front corner */}
      <mesh position={[0, 0.06, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.84, 8]} />
        <Mat kind="red" />
      </mesh>
      <mesh position={[0, -0.2, 0.86]}>
        <cylinderGeometry args={[0.03, 0.06, 0.5, 12]} />
        <Mat kind="red" />
      </mesh>
    </group>
  )
}

/* shopping bag — e-commerce */
function Bag({ kind, dark }) {
  return (
    <group>
      <RoundedBox args={[1.15, 1.2, 0.55]} radius={0.1} smoothness={4} position={[0, -0.2, 0]}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
      <mesh position={[0, 0.4, 0]}>
        <torusGeometry args={[0.3, 0.06, 16, 40, Math.PI]} />
        <Mat kind="red" />
      </mesh>
    </group>
  )
}

/* microchip — engineering */
function Chip({ kind, dark }) {
  const pins = []
  for (const side of [0, 1, 2, 3])
    for (const k of [-0.3, 0, 0.3]) {
      const a = (side * Math.PI) / 2
      pins.push({ pos: [Math.cos(a) * 0.68 - Math.sin(a) * k, Math.sin(a) * 0.68 + Math.cos(a) * k, 0], rot: a })
    }
  return (
    <group>
      <RoundedBox args={[1.1, 1.1, 0.2]} radius={0.07} smoothness={4}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
      <RoundedBox args={[0.55, 0.55, 0.08]} radius={0.04} smoothness={2} position={[0, 0, 0.11]}>
        <Mat kind="red" />
      </RoundedBox>
      {pins.map((p, i) => (
        <mesh key={i} position={p.pos} rotation={[0, 0, p.rot]}>
          <boxGeometry args={[0.26, 0.09, 0.08]} />
          <Mat kind="grey" />
        </mesh>
      ))}
    </group>
  )
}

/* padlock — security */
function Lock({ kind, dark }) {
  return (
    <group>
      <RoundedBox args={[1.05, 0.85, 0.42]} radius={0.12} smoothness={4} position={[0, -0.28, 0]}>
        <Mat kind={kind} dark={dark} />
      </RoundedBox>
      <mesh position={[0, 0.14, 0]}>
        <torusGeometry args={[0.32, 0.09, 20, 40, Math.PI]} />
        <Mat kind="grey" />
      </mesh>
      <mesh position={[0, -0.24, 0.22]}>
        <cylinderGeometry args={[0.09, 0.09, 0.04, 24]} />
        <Mat kind="white" />
      </mesh>
    </group>
  )
}

export const ICONS = { code: Code, gear: Gear, database: Database, chat: Chat, chart: Chart, cloud: Cloud, monitor: Monitor, cursor: Cursor, cap: GradCap, bag: Bag, chip: Chip, lock: Lock }
