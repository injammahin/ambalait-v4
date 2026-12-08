import { useMemo } from "react"
import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { siGit, siLaravel, siMysql, siNodedotjs, siReact } from "simple-icons"
import { ICONS as BASE } from "./TechIcons"

/*
  Real tech logos in their brand colours, extruded into soft satin 3D.
  Logo shapes come from Simple Icons (24×24 SVG paths), kept 2.5D:
  thin layers that face the viewer.
*/

const glossy = (color, extra = {}) => (
  <meshPhysicalMaterial color={color} roughness={0.42} metalness={0} clearcoat={0.25} clearcoatRoughness={0.5} envMapIntensity={0.55} {...extra} />
)

const loader = new SVGLoader()
const SIZE = 1.75 // world units across

function useLogoGeometry(icon) {
  return useMemo(() => {
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${icon.path}"/></svg>`)
    const shapes = paths.flatMap((p) => SVGLoader.createShapes(p))
    const g = new THREE.ExtrudeGeometry(shapes, {
      depth: 1.6,
      bevelEnabled: true,
      bevelThickness: 0.4,
      bevelSize: 0.25,
      bevelSegments: 4,
      curveSegments: 14,
    })
    g.center()
    const s = SIZE / 24
    g.scale(s, -s, s) // SVG y points down
    g.computeVertexNormals()
    return g
  }, [icon])
}

function SvgLogo({ icon, backplate }) {
  const geo = useLogoGeometry(icon)
  return (
    <group>
      <mesh geometry={geo}>{glossy(`#${icon.hex}`)}</mesh>
      {/* fills the cut-out letters (e.g. the "JS" in the JavaScript tile) */}
      {backplate && (
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[SIZE * 0.97, SIZE * 0.97, 0.2]} />
          {glossy(backplate)}
        </mesh>
      )}
    </group>
  )
}

const logo = (icon, opts) =>
  function Logo() {
    return <SvgLogo icon={icon} {...opts} />
  }

export const LOGOS = {
  react: logo(siReact),
  mysql: logo(siMysql),
  laravel: logo(siLaravel),
  git: logo(siGit),
  node: logo(siNodedotjs),
  chat: BASE.chat,
  chart: BASE.chart,
}
