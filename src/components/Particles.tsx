import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store'
import { COLORS } from '../constants'

function Particle({ x, y, z, type, time }: {
  x: number; y: number; z: number; type: string; time: number
}) {
  const ref = useRef<THREE.Group>(null)

  useFrame(() => {
    if (!ref.current) return
    // Expand outward
    ref.current.scale.setScalar(Math.max(0, 1 - time))
  })

  const color = type === 'coin' ? COLORS.coin
    : type === 'shield' ? COLORS.shield
    : type === 'magnet' ? COLORS.magnet
    : type === 'boost' ? COLORS.boost
    : '#FFFFFF'

  const count = 8
  const spread = time * 2

  return (
    <group ref={ref} position={[x, y, z]}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2
        const px = Math.cos(angle) * spread
        const py = Math.sin(angle) * spread * 0.5 + time * 1.5
        const pz = Math.sin(angle + 1) * spread * 0.3
        return (
          <mesh key={i} position={[px, py, pz]}>
            <sphereGeometry args={[0.05, 4, 4]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1 - time}
              transparent
              opacity={Math.max(0, 1 - time)}
            />
          </mesh>
        )
      })}
    </group>
  )
}

export default function Particles() {
  const particles = useGameStore((s) => s.particles)

  return (
    <group>
      {particles.map((p) => (
        <Particle key={p.id} x={p.x} y={p.y} z={p.z} type={p.type} time={p.time} />
      ))}
    </group>
  )
}
