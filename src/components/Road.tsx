import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store'
import { COLORS, LANE_WIDTH, ROAD_SEGMENT_LENGTH, ROAD_SEGMENTS } from '../constants'

function RoadSegment({ z }: { z: number }) {
  const roadWidth = LANE_WIDTH * 3.2

  return (
    <group position={[0, 0, z]}>
      {/* Main road surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0.005, 0]}>
        <planeGeometry args={[roadWidth, ROAD_SEGMENT_LENGTH]} />
        <meshStandardMaterial color={COLORS.road} roughness={0.9} />
      </mesh>

      {/* Lane dividers */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * LANE_WIDTH, 0.01, 0]}
          receiveShadow
        >
          <planeGeometry args={[0.08, ROAD_SEGMENT_LENGTH]} />
          <meshStandardMaterial color={COLORS.roadLine} />
        </mesh>
      ))}

      {/* Road edges */}
      {[-1, 1].map((side) => (
        <mesh
          key={`edge-${side}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * roadWidth / 2, 0.008, 0]}
          receiveShadow
        >
          <planeGeometry args={[0.15, ROAD_SEGMENT_LENGTH]} />
          <meshStandardMaterial color="#6B5210" />
        </mesh>
      ))}
    </group>
  )
}

export default function Road() {
  const segmentsRef = useRef<THREE.Group>(null)
  // Cache all road materials once to avoid traversal every frame
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([])

  useEffect(() => {
    if (!segmentsRef.current) return
    const mats: THREE.MeshStandardMaterial[] = []
    segmentsRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        mats.push(obj.material)
      }
    })
    materialsRef.current = mats
  }, [])

  useFrame((_, delta) => {
    if (!segmentsRef.current) return
    const s = useGameStore.getState()
    if (s.phase !== 'running' && s.phase !== 'sky') return

    const d = s.speed * Math.min(delta, 0.05)

    segmentsRef.current.children.forEach((child) => {
      child.position.z -= d
      if (child.position.z < -ROAD_SEGMENT_LENGTH) {
        child.position.z += ROAD_SEGMENTS * ROAD_SEGMENT_LENGTH
      }
    })

    // Fade road during sky phase using cached materials
    const opacity = 1 - s.skyTransition
    const transparent = s.skyTransition > 0
    const mats = materialsRef.current
    for (let i = 0, len = mats.length; i < len; i++) {
      mats[i].opacity = opacity
      mats[i].transparent = transparent
    }
  })

  return (
    <group ref={segmentsRef}>
      {Array.from({ length: ROAD_SEGMENTS }).map((_, i) => (
        <RoadSegment key={i} z={i * ROAD_SEGMENT_LENGTH - ROAD_SEGMENT_LENGTH} />
      ))}
    </group>
  )
}
