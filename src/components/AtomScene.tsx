import { Component, forwardRef, Suspense, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject, ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import { AdditiveBlending, CanvasTexture, Color, Group, MathUtils, Mesh, MeshPhysicalMaterial, NormalBlending, Vector3 } from 'three'
import type { Line2, OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { Element } from '../data/elements'
import type { Theme } from '../hooks/usePreferences'

export interface AtomSceneHandle {
  reset: () => void
  zoom: (direction: number) => void
}

interface Props {
  element: Element
  color: string
  playing: boolean
  reducedMotion: boolean
  showShells: boolean
  theme: Theme
  themeTransitioning: boolean
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,0.9)')
  gradient.addColorStop(0.18, 'rgba(255,255,255,0.45)')
  gradient.addColorStop(0.5, 'rgba(255,255,255,0.08)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

function Electron({ phase, radius, speed, orbitTime, color, reducedMotion, glow, theme }: {
  phase: number; radius: MutableRefObject<number>; speed: number; orbitTime: MutableRefObject<number>;
  color: string; reducedMotion: boolean; glow: CanvasTexture; theme: Theme
}) {
  const ref = useRef<Group>(null)
  const offset = useRef(phase)
  const initialScale = useRef(reducedMotion ? 1 : 0.3)
  useFrame((state, delta) => {
    if (!ref.current) return
    const step = Math.min(delta, 0.05)
    offset.current = reducedMotion ? phase : MathUtils.damp(offset.current, phase, 7, step)
    const angle = offset.current + orbitTime.current * speed
    ref.current.position.set(Math.cos(angle) * radius.current, Math.sin(angle) * radius.current, 0)
    ref.current.scale.setScalar(reducedMotion ? 1 : MathUtils.damp(ref.current.scale.x, 1, 8, step))
    if (!reducedMotion && (Math.abs(offset.current - phase) > 0.001 || ref.current.scale.x < 0.999)) state.invalidate()
  })
  return (
    <group ref={ref} scale={initialScale.current} position={[Math.cos(phase) * radius.current, Math.sin(phase) * radius.current, 0]}>
      <mesh>
        <sphereGeometry args={[0.039, 12, 12]} />
        <meshStandardMaterial color={theme === 'light' ? color : '#effff6'} emissive={color} emissiveIntensity={theme === 'light' ? 0.25 : 2.4} roughness={0.2} />
      </mesh>
      <sprite scale={[0.35, 0.35, 0.35]}>
        <spriteMaterial map={glow} color={color} transparent opacity={theme === 'light' ? 0.18 : 0.65} blending={theme === 'light' ? NormalBlending : AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  )
}

function Shell({ index, count, total, color, playing, showShells, reducedMotion, glow, theme }: {
  index: number; count: number; total: number; color: string; playing: boolean; showShells: boolean;
  reducedMotion: boolean; glow: CanvasTexture; theme: Theme
}) {
  const radius = total === 1 ? 1.75 : 1.05 + (index / (total - 1)) * 1.35
  const currentRadius = useRef(reducedMotion ? radius : radius * 0.72)
  const velocity = useRef(0)
  const orbitTime = useRef(0)
  const group = useRef<Group>(null)
  const ring = useRef<Group>(null)
  const line = useRef<Line2>(null)
  const softLine = useRef<Line2>(null)
  const points = useMemo(() => Array.from({ length: 161 }, (_, i): [number, number, number] => {
    const angle = (i / 160) * Math.PI * 2
    return [Math.cos(angle), Math.sin(angle), 0]
  }), [])
  const rotations: [number, number, number][] = [
    [1.02, 0.3, 0.45], [-0.78, 0.5, -0.55], [0.28, 1.1, 0.2],
    [-1.1, -0.3, 0.7], [0.75, -0.8, -0.3], [0.3, 0.6, 1.1], [-0.6, 0.2, -0.9],
  ]
  useFrame((state, delta) => {
    const step = Math.min(delta, 0.04)
    if (reducedMotion) {
      currentRadius.current = radius
      velocity.current = 0
    } else {
      velocity.current = (velocity.current + (radius - currentRadius.current) * 85 * step) * Math.exp(-13 * step)
      currentRadius.current += velocity.current * step
    }
    ring.current?.scale.setScalar(currentRadius.current)
    if (playing && !reducedMotion) orbitTime.current += step
    if (group.current) {
      const base = rotations[index]
      group.current.rotation.set(base[0] + Math.sin(orbitTime.current * 0.19 + index) * 0.045,
        base[1] + Math.sin(orbitTime.current * 0.16) * 0.05, base[2])
    }
    const opacity = showShells ? (theme === 'light' ? 0.46 : 0.32) : 0
    if (line.current) line.current.material.opacity = reducedMotion ? opacity : MathUtils.damp(line.current.material.opacity, opacity, 7, step)
    if (softLine.current) softLine.current.material.opacity = reducedMotion ? opacity * 0.45 : MathUtils.damp(softLine.current.material.opacity, opacity * 0.45, 7, step)
    if (!reducedMotion && (Math.abs(currentRadius.current - radius) > 0.001 || Math.abs(velocity.current) > 0.005
      || (line.current && Math.abs(line.current.material.opacity - opacity) > 0.001))) state.invalidate()
  })
  return (
    <group ref={group} rotation={rotations[index]}>
      <group ref={ring} scale={currentRadius.current}>
        <Line ref={line} points={points} color={color} transparent opacity={0} lineWidth={0.85} />
        <Line ref={softLine} points={points} color={color} transparent opacity={0} lineWidth={3} />
      </group>
      {Array.from({ length: count }, (_, i) => (
        <Electron key={i} phase={(i / count) * Math.PI * 2 + index * 0.7} radius={currentRadius} orbitTime={orbitTime}
          speed={(index % 2 ? -1 : 1) * (0.2 + 0.12 / (index + 1))}
          color={color} reducedMotion={reducedMotion} glow={glow} theme={theme} />
      ))}
    </group>
  )
}

function Nucleon({ position, color, radius, reducedMotion, theme }: {
  position: [number, number, number]; color: string; radius: number; reducedMotion: boolean; theme: Theme
}) {
  const mesh = useRef<Mesh>(null)
  const initialColor = useRef(color)
  const initialPosition = useRef(position)
  const initialScale = useRef(reducedMotion ? 1 : 0.4)
  const targetPosition = useMemo(() => new Vector3(...position), [position])
  const targetColor = useMemo(() => new Color(color), [color])
  useFrame((state, delta) => {
    if (!mesh.current) return
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 7)
    mesh.current.position.lerp(targetPosition, alpha)
    mesh.current.scale.setScalar(MathUtils.lerp(mesh.current.scale.x, 1, alpha))
    const material = mesh.current.material as MeshPhysicalMaterial
    material.color.lerp(targetColor, alpha)
    material.emissive.lerp(targetColor, alpha)
    if (!reducedMotion && (mesh.current.position.distanceToSquared(targetPosition) > 0.000001 || mesh.current.scale.x < 0.999
      || Math.abs(material.color.r - targetColor.r) + Math.abs(material.color.g - targetColor.g) + Math.abs(material.color.b - targetColor.b) > 0.001)) state.invalidate()
  })
  return <mesh ref={mesh} position={initialPosition.current} scale={initialScale.current}>
    <sphereGeometry args={[radius, 24, 24]} />
    <meshPhysicalMaterial color={initialColor.current} roughness={0.28} metalness={0.18}
      clearcoat={0.9} clearcoatRoughness={0.16} emissive={initialColor.current} emissiveIntensity={theme === 'light' ? 0.025 : 0.12} />
  </mesh>
}

function Atom({ element, color, playing, reducedMotion, showShells, glow, theme }: Props & { glow: CanvasTexture }) {
  const group = useRef<Group>(null)
  const elapsed = useRef(0)
  const initialScale = useRef(reducedMotion ? 1 : 0.7)
  // A representative cluster; the visual does not claim to show every nucleon.
  const nucleons = useMemo(() => {
    const count = Math.min(Math.max(1, Math.round(Number(element.mass.replace(/[\[\]]/g, '')))), 52)
    const radius = count === 1 ? 0 : 0.24 + Math.min(count / 100, 0.25)
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / Math.max(count - 1, 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const theta = i * Math.PI * (3 - Math.sqrt(5))
      const layer = i % 5 === 0 ? 0.55 : 1
      return {
        position: [Math.cos(theta) * r * radius * layer, y * radius * layer, Math.sin(theta) * r * radius * layer] as [number, number, number],
        proton: i % 2 === 0,
      }
    })
  }, [element.mass])

  useEffect(() => {
    if (group.current && !reducedMotion) group.current.scale.setScalar(0.94)
  }, [element.number])

  useFrame((state, delta) => {
    if (!group.current) return
    if (reducedMotion) {
      group.current.scale.setScalar(1)
      return
    }
    const step = Math.min(delta, 0.05)
    elapsed.current += step
    const scale = MathUtils.damp(group.current.scale.x, playing ? 1 + Math.sin(elapsed.current * 0.9) * 0.006 : 1, 6, step)
    group.current.scale.setScalar(scale)
    if (Math.abs(scale - 1) > 0.001) state.invalidate()
    if (playing) {
      group.current.rotation.y += step * 0.035
      group.current.position.y = Math.sin(elapsed.current * 0.6) * 0.06
    }
  })

  return (
    <group ref={group} scale={initialScale.current} rotation={[0.12, -0.2, 0]}>
      <sprite scale={[2.4, 2.4, 2.4]}>
        <spriteMaterial map={glow} color={color} transparent opacity={0.09} blending={AdditiveBlending} depthWrite={false} />
      </sprite>
      {nucleons.map((nucleon, i) => (
        <Nucleon key={i} position={nucleon.position} radius={nucleons.length === 1 ? 0.2 : 0.135}
          color={nucleon.proton ? color : theme === 'light' ? '#b6c2ba' : '#e5dfd3'} reducedMotion={reducedMotion} theme={theme} />
      ))}
      {element.shells.map((count, index) => (
        <Shell key={index} index={index} count={count} total={element.shells.length}
          color={color} playing={playing && !reducedMotion} reducedMotion={reducedMotion} showShells={showShells} glow={glow} theme={theme} />
      ))}
    </group>
  )
}

interface CameraRequest { position: Vector3; target: Vector3 }

function ThemeRenderFrame({ frozen, theme }: { frozen: boolean; theme: Theme }) {
  const get = useThree((state) => state.get)
  const previousTheme = useRef<Theme | null>(null)
  useLayoutEffect(() => {
    const state = get()
    if (frozen && previousTheme.current !== theme) {
      // Render the new palette once for the snapshot, without a continuous WebGL loop.
      state.advance(state.clock.elapsedTime + 1 / 60, false)
    } else if (!frozen) {
      state.invalidate()
    }
    previousTheme.current = theme
  }, [frozen, theme, get])
  return null
}

function CameraMotion({ controls, request, reducedMotion }: {
  controls: MutableRefObject<OrbitControlsImpl | null>; request: MutableRefObject<CameraRequest | null>; reducedMotion: boolean
}) {
  useFrame((state, delta) => {
    const destination = request.current, controller = controls.current
    if (!destination || !controller) return
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 8)
    controller.object.position.lerp(destination.position, alpha)
    controller.target.lerp(destination.target, alpha)
    if (controller.object.position.distanceTo(destination.position) < 0.005) {
      controller.object.position.copy(destination.position)
      controller.target.copy(destination.target)
      request.current = null
    }
    controller.update()
    if (request.current) state.invalidate()
  })
  return null
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <div className="scene-fallback"><span>3D preview unavailable</span><p>Enable WebGL or try a current browser. You can still explore every element below.</p></div>
      : this.props.children
  }
}

const AtomScene = forwardRef<AtomSceneHandle, Props>(function AtomScene(props, ref) {
  const controls = useRef<OrbitControlsImpl>(null)
  const cameraRequest = useRef<CameraRequest | null>(null)
  const container = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const glow = useMemo(makeGlowTexture, [])
  useEffect(() => () => glow.dispose(), [glow])
  useEffect(() => {
    if (!container.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])
  useImperativeHandle(ref, () => ({
    reset: () => {
      cameraRequest.current = { position: new Vector3(0, 0.3, 8.6), target: new Vector3() }
      controls.current?.dispatchEvent({ type: 'change', target: controls.current })
    },
    zoom: (direction) => {
      if (!controls.current) return
      const controller = controls.current
      const offset = (cameraRequest.current?.position ?? controller.object.position).clone().sub(controller.target)
      offset.setLength(MathUtils.clamp(offset.length() * (direction > 0 ? 0.85 : 1.18), 4.5, 12))
      cameraRequest.current = { position: controller.target.clone().add(offset), target: controller.target.clone() }
      controller.dispatchEvent({ type: 'change', target: controller })
    },
  }), [])

  return (
    <div ref={container} className="atom-canvas" data-render-state={props.themeTransitioning ? 'theme-paused' : props.playing && !props.reducedMotion && visible ? 'animating' : 'idle'}>
    <SceneBoundary>
      <Canvas camera={{ position: [0, 0.3, 8.6], fov: 39 }} dpr={[1, 1.75]}
        frameloop={props.themeTransitioning ? 'never' : props.playing && !props.reducedMotion && visible ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        fallback={<div className="canvas-fallback">Your browser does not support the 3D preview.</div>}
        aria-label={`Interactive schematic of ${props.element.name}. Drag to rotate, scroll to zoom.`}>
        <ambientLight intensity={props.theme === 'light' ? 0.9 : 0.65} />
        <pointLight position={[3, 4, 5]} intensity={props.theme === 'light' ? 45 : 65} color="#e9fff6" />
        <pointLight position={[-4, -1, 2]} intensity={30} color="#9bbad5" />
        <pointLight position={[1, -3, -3]} intensity={28} color={props.color} />
        <Suspense fallback={null}>
          <Atom {...props} playing={props.playing && visible && !props.themeTransitioning} reducedMotion={props.reducedMotion || props.themeTransitioning} glow={glow} />
        </Suspense>
        <OrbitControls ref={controls} enablePan={false} enableDamping={!props.reducedMotion}
          onStart={() => { cameraRequest.current = null }} dampingFactor={0.07} rotateSpeed={0.65} minDistance={4.5} maxDistance={12} />
        <CameraMotion controls={controls} request={cameraRequest} reducedMotion={props.reducedMotion || props.themeTransitioning} />
        <ThemeRenderFrame frozen={props.themeTransitioning} theme={props.theme} />
      </Canvas>
    </SceneBoundary>
    </div>
  )
})

export default AtomScene
