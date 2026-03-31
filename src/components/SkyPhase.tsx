import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store'
import { COLORS } from '../constants'

function Cloud({ position, scale }: { position: [number, number, number]; scale: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color={COLORS.cloud} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0.8, -0.1, 0.2]}>
        <sphereGeometry args={[0.7, 8, 6]} />
        <meshStandardMaterial color={COLORS.cloud} transparent opacity={0.9} />
      </mesh>
      <mesh position={[-0.7, -0.15, -0.1]}>
        <sphereGeometry args={[0.65, 8, 6]} />
        <meshStandardMaterial color={COLORS.cloud} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0.3, 0.3, 0.3]}>
        <sphereGeometry args={[0.6, 8, 6]} />
        <meshStandardMaterial color={COLORS.cloud} transparent opacity={0.85} />
      </mesh>
      <mesh position={[-0.3, -0.3, 0]}>
        <sphereGeometry args={[0.8, 8, 6]} />
        <meshStandardMaterial color={COLORS.cloudShadow} transparent opacity={0.7} />
      </mesh>
    </group>
  )
}

export default function SkyPhase() {
  const skyTransition = useGameStore((s) => s.skyTransition)
  const phase = useGameStore((s) => s.phase)
  const speed = useGameStore((s) => s.speed)
  const groupRef = useRef<THREE.Group>(null)

  // Background floating clouds
  const decorativeClouds = useMemo(() => {
    const clouds: { pos: [number, number, number]; scale: number }[] = []
    for (let i = 0; i < 20; i++) {
      clouds.push({
        pos: [
          (Math.random() - 0.5) * 60,
          3 + Math.random() * 10,
          Math.random() * 100,
        ],
        scale: 0.8 + Math.random() * 1.5,
      })
    }
    return clouds
  }, [])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    if (phase !== 'sky' && skyTransition === 0) return

    // Scroll decorative clouds
    groupRef.current.children.forEach((child, i) => {
      child.position.z -= speed * Math.min(delta, 0.05) * 0.3
      if (child.position.z < -30) {
        child.position.z += 130
      }
    })
  })

  if (skyTransition === 0 && phase !== 'sky') return null

  return (
    <group>
      {/* Decorative background clouds */}
      <group ref={groupRef}>
        {decorativeClouds.map((c, i) => (
          <Cloud key={i} position={c.pos} scale={c.scale * (0.3 + skyTransition * 0.7)} />
        ))}
      </group>

      {/* Ambient sky lighting */}
      <ambientLight intensity={skyTransition * 0.3} color="#E8F0FF" />
    </group>
  )
}
