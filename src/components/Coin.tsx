import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LANE_POSITIONS, COLORS } from '../constants'
import { WorldObject } from '../types'
import { useGameStore } from '../store'

export default function Coin({ data }: { data: WorldObject }) {
  const ref = useRef<THREE.Group>(null)
  const magnet = useGameStore((s) => s.magnet)

  useFrame((state) => {
    if (!ref.current) return
    // Spin
    ref.current.rotation.y = state.clock.elapsedTime * 3
    // Bob
    ref.current.position.y = data.y + 0.8 + Math.sin(state.clock.elapsedTime * 4 + data.z) * 0.1
  })

  if (data.collected) return null

  const x = LANE_POSITIONS[data.lane + 1]

  return (
    <group ref={ref} position={[x, data.y + 0.8, data.z]}>
      <mesh castShadow>
        <torusGeometry args={[0.18, 0.06, 8, 16]} />
        <meshStandardMaterial
          color={COLORS.coin}
          metalness={0.8}
          roughness={0.2}
          emissive={COLORS.coin}
          emissiveIntensity={magnet > 0 ? 0.8 : 0.3}
        />
      </mesh>
      {/* Inner circle */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 8]} />
        <meshStandardMaterial
          color="#FFC000"
          metalness={0.9}
          roughness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Glow when magnet active */}
      {magnet > 0 && (
        <pointLight
          color={COLORS.coin}
          intensity={0.5}
          distance={3}
        />
      )}
    </group>
  )
}
