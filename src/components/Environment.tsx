import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { COLORS, LANE_WIDTH } from '../constants'
import { gameRuntime } from '../runtime/GameRuntime'

const treeCount = 40
const flowerCount = 60

const treeArgs = [undefined, undefined, treeCount] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]
const flowerArgs = [undefined, undefined, flowerCount] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]

function setInstance(
  mesh: THREE.InstancedMesh | null,
  object: THREE.Object3D,
  index: number,
  position: [number, number, number],
  scale: [number, number, number] = [1, 1, 1]
) {
  if (!mesh) return
  object.position.set(position[0], position[1], position[2])
  object.rotation.set(0, 0, 0)
  object.scale.set(scale[0], scale[1], scale[2])
  object.updateMatrix()
  mesh.setMatrixAt(index, object.matrix)
}

function finishMesh(mesh: THREE.InstancedMesh | null, count: number) {
  if (!mesh) return
  mesh.count = count
  mesh.instanceMatrix.needsUpdate = true
}

function makeMountainLayer(count: number, spacing: number, start: number, color: string) {
  const result: { pos: [number, number, number]; scale: [number, number, number]; color: string }[] = []
  for (let i = 0; i < count; i++) {
    const x = (i - count / 2) * spacing + (Math.random() - 0.5) * spacing * 0.4
    result.push({
      pos: [x, start === -80 ? 5 : start === -50 ? 3 : 2, start + Math.random() * 10],
      scale:
        start === -80
          ? [15 + Math.random() * 10, 20 + Math.random() * 15, 10]
          : start === -50
          ? [12 + Math.random() * 8, 15 + Math.random() * 10, 8]
          : [10 + Math.random() * 6, 10 + Math.random() * 8, 6],
      color,
    })
  }
  return result
}

function MountainLayer({ data, color }: {
  data: { pos: [number, number, number]; scale: [number, number, number] }[]
  color: string
}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const object = useMemo(() => new THREE.Object3D(), [])
  const args = useMemo(
    () => [undefined, undefined, data.length] as unknown as [THREE.BufferGeometry, THREE.Material, number],
    [data.length]
  )

  useEffect(() => {
    for (let i = 0; i < data.length; i++) {
      setInstance(ref.current, object, i, data[i].pos, data[i].scale)
    }
    finishMesh(ref.current, data.length)
  }, [data, object])

  return (
    <instancedMesh ref={ref} args={args}>
      <coneGeometry args={[1, 1, 4]} />
      <meshBasicMaterial color={color} fog />
    </instancedMesh>
  )
}

export default function Environment() {
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const canopyARef = useRef<THREE.InstancedMesh>(null)
  const canopyBRef = useRef<THREE.InstancedMesh>(null)
  const flowerStemRef = useRef<THREE.InstancedMesh>(null)
  const flowerHeadRef = useRef<THREE.InstancedMesh>(null)
  const object = useMemo(() => new THREE.Object3D(), [])

  const mountainLayers = useMemo(
    () => [
      makeMountainLayer(12, 25, -80, COLORS.mountainFar),
      makeMountainLayer(8, 30, -50, COLORS.mountainMid),
      makeMountainLayer(6, 35, -35, COLORS.mountainNear),
    ],
    []
  )

  const treePositions = useMemo(() => {
    const positions = new Float32Array(treeCount * 2)
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1
      positions[i * 2] = side * (LANE_WIDTH * 1.8 + Math.random() * 3 + 1)
      positions[i * 2 + 1] = (i / treeCount) * 120 - 10
    }
    return positions
  }, [])

  const flowerData = useMemo(() => {
    const positions = new Float32Array(flowerCount * 2)
    const colors = COLORS.flowers.map((color) => new THREE.Color(color))
    const colorIndices = new Uint8Array(flowerCount)
    for (let i = 0; i < flowerCount; i++) {
      const side = i % 2 === 0 ? -1 : 1
      positions[i * 2] = side * (LANE_WIDTH * 1.3 + Math.random() * 2 + 0.5)
      positions[i * 2 + 1] = (i / flowerCount) * 120 - 10
      colorIndices[i] = Math.floor(Math.random() * colors.length)
    }
    return { positions, colors, colorIndices }
  }, [])

  useEffect(() => {
    if (!flowerHeadRef.current) return
    for (let i = 0; i < flowerCount; i++) {
      flowerHeadRef.current.setColorAt(i, flowerData.colors[flowerData.colorIndices[i]])
    }
    if (flowerHeadRef.current.instanceColor) {
      flowerHeadRef.current.instanceColor.needsUpdate = true
    }
  }, [flowerData])

  useFrame((_, delta) => {
    const travel = gameRuntime.isRunning() ? gameRuntime.getSpeed() * Math.min(delta, 0.05) : 0

    for (let i = 0; i < treeCount; i++) {
      if (travel > 0) {
        treePositions[i * 2 + 1] -= travel
        if (treePositions[i * 2 + 1] < -15) treePositions[i * 2 + 1] += 130
      }
      const x = treePositions[i * 2]
      const z = treePositions[i * 2 + 1]
      setInstance(trunkRef.current, object, i, [x, 0.6, z])
      setInstance(canopyARef.current, object, i, [x, 1.5, z])
      setInstance(canopyBRef.current, object, i, [x, 2, z])
    }

    for (let i = 0; i < flowerCount; i++) {
      if (travel > 0) {
        flowerData.positions[i * 2 + 1] -= travel
        if (flowerData.positions[i * 2 + 1] < -15) flowerData.positions[i * 2 + 1] += 130
      }
      const x = flowerData.positions[i * 2]
      const z = flowerData.positions[i * 2 + 1]
      setInstance(flowerStemRef.current, object, i, [x, 0.15, z])
      setInstance(flowerHeadRef.current, object, i, [x, 0.35, z])
    }

    finishMesh(trunkRef.current, treeCount)
    finishMesh(canopyARef.current, treeCount)
    finishMesh(canopyBRef.current, treeCount)
    finishMesh(flowerStemRef.current, flowerCount)
    finishMesh(flowerHeadRef.current, flowerCount)
  })

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 30]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color={COLORS.grass} />
      </mesh>

      <MountainLayer data={mountainLayers[0]} color={COLORS.mountainFar} />
      <MountainLayer data={mountainLayers[1]} color={COLORS.mountainMid} />
      <MountainLayer data={mountainLayers[2]} color={COLORS.mountainNear} />

      <instancedMesh ref={trunkRef} args={treeArgs}>
        <cylinderGeometry args={[0.08, 0.12, 1.2, 6]} />
        <meshStandardMaterial color={COLORS.treeTrunk} />
      </instancedMesh>
      <instancedMesh ref={canopyARef} args={treeArgs}>
        <coneGeometry args={[0.5, 1.2, 6]} />
        <meshStandardMaterial color={COLORS.treeCanopy} />
      </instancedMesh>
      <instancedMesh ref={canopyBRef} args={treeArgs}>
        <coneGeometry args={[0.35, 0.8, 6]} />
        <meshStandardMaterial color="#2EA043" />
      </instancedMesh>

      <instancedMesh ref={flowerStemRef} args={flowerArgs}>
        <cylinderGeometry args={[0.015, 0.015, 0.3, 4]} />
        <meshStandardMaterial color="#4a8c3f" />
      </instancedMesh>
      <instancedMesh ref={flowerHeadRef} args={flowerArgs}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial vertexColors emissive="#222222" emissiveIntensity={0.2} />
      </instancedMesh>

      <ambientLight intensity={0.6} color="#FFF5E6" />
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
    </>
  )
}
