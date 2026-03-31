import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LANE_POSITIONS, COLORS } from '../constants'
import { WorldObject } from '../types'

function ShieldPickup() {
  return (
    <>
      <mesh>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial
          color={COLORS.shield}
          transparent
          opacity={0.7}
          emissive={COLORS.shield}
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial
          color={COLORS.shield}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  )
}

function MagnetPickup() {
  return (
    <>
      {/* U-shape magnet body */}
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[0.18, 0.06, 8, 12, Math.PI]} />
        <meshStandardMaterial
          color={COLORS.magnet}
          emissive={COLORS.magnet}
          emissiveIntensity={0.5}
        />
      </mesh>
      {/* Magnet poles */}
      <mesh position={[-0.18, -0.08, 0]}>
        <boxGeometry args={[0.1, 0.16, 0.1]} />
        <meshStandardMaterial color="#CC0000" />
      </mesh>
      <mesh position={[0.18, -0.08, 0]}>
        <boxGeometry args={[0.1, 0.16, 0.1]} />
        <meshStandardMaterial color="#0000CC" />
      </mesh>
    </>
  )
}

function BoostPickup() {
  return (
    <>
      {/* Lightning bolt-ish shape */}
      <mesh>
        <coneGeometry args={[0.2, 0.5, 3]} />
        <meshStandardMaterial
          color={COLORS.boost}
          emissive={COLORS.boost}
          emissiveIntensity={0.6}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.3, 8, 6]} />
        <meshStandardMaterial
          color={COLORS.boost}
          transparent
          opacity={0.15}
          emissive={COLORS.boost}
          emissiveIntensity={0.3}
        />
      </mesh>
    </>
  )
}

export default function PowerUp({ data }: { data: WorldObject }) {
  const ref = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 2
    ref.current.position.y = data.y + 1 + Math.sin(state.clock.elapsedTime * 3) * 0.15
  })

  const x = LANE_POSITIONS[data.lane + 1]

  return (
    <group ref={ref} position={[x, data.y + 1, data.z]}>
      {data.variant === 'shield' && <ShieldPickup />}
      {data.variant === 'magnet' && <MagnetPickup />}
      {data.variant === 'boost' && <BoostPickup />}
      <pointLight
        color={
          data.variant === 'shield'
            ? COLORS.shield
            : data.variant === 'magnet'
            ? COLORS.magnet
            : COLORS.boost
        }
        intensity={0.4}
        distance={4}
      />
    </group>
  )
}
