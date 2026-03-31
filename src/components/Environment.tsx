import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { COLORS, LANE_WIDTH } from '../constants'
import { useGameStore } from '../store'

function Mountain({ position, scale, color }: { position: [number, number, number]; scale: [number, number, number]; color: string }) {
  return (
    <mesh position={position} scale={scale}>
      <coneGeometry args={[1, 1, 4]} />
      <meshBasicMaterial color={color} fog={true} />
    </mesh>
  )
}

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 1.2, 6]} />
        <meshStandardMaterial color={COLORS.treeTrunk} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <coneGeometry args={[0.5, 1.2, 6]} />
        <meshStandardMaterial color={COLORS.treeCanopy} />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <coneGeometry args={[0.35, 0.8, 6]} />
        <meshStandardMaterial color={'#2EA043'} />
      </mesh>
    </group>
  )
}

function Flower({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.3, 4]} />
        <meshStandardMaterial color="#4a8c3f" />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

export default function Environment() {
  const groupRef = useRef<THREE.Group>(null)

  // Generate static mountain layers
  const mountains = useMemo(() => {
    const result: { pos: [number, number, number]; scale: [number, number, number]; color: string }[] = []
    // Far mountains
    for (let i = 0; i < 12; i++) {
      const x = (i - 6) * 25 + (Math.random() - 0.5) * 10
      result.push({
        pos: [x, 5, -80 + Math.random() * 10],
        scale: [15 + Math.random() * 10, 20 + Math.random() * 15, 10],
        color: COLORS.mountainFar,
      })
    }
    // Mid mountains
    for (let i = 0; i < 8; i++) {
      const x = (i - 4) * 30 + (Math.random() - 0.5) * 15
      result.push({
        pos: [x, 3, -50 + Math.random() * 10],
        scale: [12 + Math.random() * 8, 15 + Math.random() * 10, 8],
        color: COLORS.mountainMid,
      })
    }
    // Near mountains
    for (let i = 0; i < 6; i++) {
      const x = (i - 3) * 35 + (Math.random() - 0.5) * 15
      result.push({
        pos: [x, 2, -35 + Math.random() * 5],
        scale: [10 + Math.random() * 6, 10 + Math.random() * 8, 6],
        color: COLORS.mountainNear,
      })
    }
    return result
  }, [])

  // Generate scrolling trees along the road
  const treeCount = 40
  const treePositions = useMemo(() => {
    const positions: [number, number, number][] = []
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1
      const x = side * (LANE_WIDTH * 1.8 + Math.random() * 3 + 1)
      const z = (i / treeCount) * 120 - 10
      positions.push([x, 0, z])
    }
    return positions
  }, [])

  // Flowers
  const flowerCount = 60
  const flowerData = useMemo(() => {
    const data: { pos: [number, number, number]; color: string }[] = []
    for (let i = 0; i < flowerCount; i++) {
      const side = i % 2 === 0 ? -1 : 1
      const x = side * (LANE_WIDTH * 1.3 + Math.random() * 2 + 0.5)
      const z = (i / flowerCount) * 120 - 10
      const color = COLORS.flowers[Math.floor(Math.random() * COLORS.flowers.length)]
      data.push({ pos: [x, 0, z], color })
    }
    return data
  }, [])

  const treesRef = useRef<THREE.Group>(null)
  const flowersRef = useRef<THREE.Group>(null)
  const grassMatRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame((_, delta) => {
    const { phase, speed, skyTransition } = useGameStore.getState()
    if (phase !== 'running' && phase !== 'sky') return
    const d = speed * Math.min(delta, 0.05)

    // Scroll trees
    if (treesRef.current) {
      treesRef.current.children.forEach((child) => {
        child.position.z -= d
        if (child.position.z < -15) {
          child.position.z += 130
        }
      })
    }

    // Scroll flowers
    if (flowersRef.current) {
      flowersRef.current.children.forEach((child) => {
        child.position.z -= d
        if (child.position.z < -15) {
          child.position.z += 130
        }
      })
    }

    // Update grass opacity for sky transition
    if (grassMatRef.current) {
      grassMatRef.current.opacity = 1 - skyTransition
      grassMatRef.current.transparent = skyTransition > 0
    }
  })

  return (
    <group ref={groupRef}>
      {/* Grass ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 30]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial ref={grassMatRef} color={COLORS.grass} />
      </mesh>

      {/* Mountains */}
      <group>
        {mountains.map((m, i) => (
          <Mountain key={i} position={m.pos} scale={m.scale} color={m.color} />
        ))}
      </group>

      {/* Trees */}
      <group ref={treesRef}>
        {treePositions.map((pos, i) => (
          <Tree key={i} position={pos} />
        ))}
      </group>

      {/* Flowers */}
      <group ref={flowersRef}>
        {flowerData.map((f, i) => (
          <Flower key={i} position={f.pos} color={f.color} />
        ))}
      </group>

      {/* Ambient light */}
      <ambientLight intensity={0.6} color="#FFF5E6" />
      {/* Sun directional light */}
      <directionalLight
        position={[30, 50, -20]}
        intensity={1.2}
        color="#FFF8DC"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={100}
        shadow-camera-near={1}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
    </group>
  )
}
