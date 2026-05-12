import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { COLORS, LANE_POSITIONS } from '../constants'
import { ENTITY_CAPS, gameRuntime, ParticleType } from '../runtime/GameRuntime'

const obstacleArgs = [undefined, undefined, ENTITY_CAPS.obstacles] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]
const coinArgs = [undefined, undefined, ENTITY_CAPS.coins] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]
const powerUpArgs = [undefined, undefined, ENTITY_CAPS.powerUps] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]
const particleArgs = [
  undefined,
  undefined,
  ENTITY_CAPS.particleBursts * ENTITY_CAPS.particlesPerBurst,
] as unknown as [THREE.BufferGeometry, THREE.Material, number]

function setInstance(
  mesh: THREE.InstancedMesh | null,
  object: THREE.Object3D,
  index: number,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]
) {
  if (!mesh) return
  object.position.set(position[0], position[1], position[2])
  object.rotation.set(rotation[0], rotation[1], rotation[2])
  object.scale.set(scale[0], scale[1], scale[2])
  object.updateMatrix()
  mesh.setMatrixAt(index, object.matrix)
}

function finishMesh(mesh: THREE.InstancedMesh | null, count: number) {
  if (!mesh) return
  mesh.count = count
  mesh.instanceMatrix.needsUpdate = true
}

function RuntimeObstacles() {
  const rockARef = useRef<THREE.InstancedMesh>(null)
  const rockBRef = useRef<THREE.InstancedMesh>(null)
  const rockCRef = useRef<THREE.InstancedMesh>(null)
  const logBodyRef = useRef<THREE.InstancedMesh>(null)
  const logRingARef = useRef<THREE.InstancedMesh>(null)
  const logRingBRef = useRef<THREE.InstancedMesh>(null)
  const bushARef = useRef<THREE.InstancedMesh>(null)
  const bushBRef = useRef<THREE.InstancedMesh>(null)
  const bushCRef = useRef<THREE.InstancedMesh>(null)
  const bushTopRef = useRef<THREE.InstancedMesh>(null)
  const object = useMemo(() => new THREE.Object3D(), [])

  useFrame(() => {
    let rockA = 0
    let rockB = 0
    let rockC = 0
    let logBody = 0
    let logRingA = 0
    let logRingB = 0
    let bushA = 0
    let bushB = 0
    let bushC = 0
    let bushTop = 0

    const obstacles = gameRuntime.obstacles
    for (let i = 0; i < obstacles.length; i++) {
      const obstacle = obstacles[i]
      if (!obstacle.active) continue
      const x = LANE_POSITIONS[obstacle.lane + 1]
      const z = obstacle.z

      if (obstacle.variant === 'rock') {
        setInstance(rockARef.current, object, rockA++, [x, 0.3, z])
        setInstance(rockBRef.current, object, rockB++, [x + 0.2, 0.2, z + 0.15])
        setInstance(rockCRef.current, object, rockC++, [x - 0.15, 0.15, z - 0.1])
      } else if (obstacle.variant === 'log') {
        setInstance(logBodyRef.current, object, logBody++, [x, 0.2, z], [0, 0, Math.PI / 2])
        setInstance(logRingARef.current, object, logRingA++, [x + 0.9, 0.2, z], [0, 0, Math.PI / 2])
        setInstance(logRingBRef.current, object, logRingB++, [x - 0.9, 0.2, z], [0, 0, Math.PI / 2])
      } else {
        const height = obstacle.variant === 'tallBush' ? 1.5 : 0.8
        setInstance(bushARef.current, object, bushA++, [x, height * 0.4, z])
        setInstance(bushBRef.current, object, bushB++, [x + 0.25, height * 0.35, z + 0.15])
        setInstance(bushCRef.current, object, bushC++, [x - 0.2, height * 0.3, z - 0.1])
        if (obstacle.variant === 'tallBush') {
          setInstance(bushTopRef.current, object, bushTop++, [x, height * 0.7, z])
        }
      }
    }

    finishMesh(rockARef.current, rockA)
    finishMesh(rockBRef.current, rockB)
    finishMesh(rockCRef.current, rockC)
    finishMesh(logBodyRef.current, logBody)
    finishMesh(logRingARef.current, logRingA)
    finishMesh(logRingBRef.current, logRingB)
    finishMesh(bushARef.current, bushA)
    finishMesh(bushBRef.current, bushB)
    finishMesh(bushCRef.current, bushC)
    finishMesh(bushTopRef.current, bushTop)
  })

  return (
    <>
      <instancedMesh ref={rockARef} args={obstacleArgs} castShadow>
        <dodecahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#808080" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={rockBRef} args={obstacleArgs} castShadow>
        <dodecahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#6e6e6e" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={rockCRef} args={obstacleArgs} castShadow>
        <dodecahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#929292" roughness={0.85} />
      </instancedMesh>

      <instancedMesh ref={logBodyRef} args={obstacleArgs} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 1.8, 8]} />
        <meshStandardMaterial color="#6B3E12" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={logRingARef} args={obstacleArgs}>
        <cylinderGeometry args={[0.19, 0.19, 0.02, 8]} />
        <meshStandardMaterial color="#8B5A2B" />
      </instancedMesh>
      <instancedMesh ref={logRingBRef} args={obstacleArgs}>
        <cylinderGeometry args={[0.19, 0.19, 0.02, 8]} />
        <meshStandardMaterial color="#8B5A2B" />
      </instancedMesh>

      <instancedMesh ref={bushARef} args={obstacleArgs} castShadow>
        <sphereGeometry args={[0.4, 8, 6]} />
        <meshStandardMaterial color="#2d8c2d" />
      </instancedMesh>
      <instancedMesh ref={bushBRef} args={obstacleArgs} castShadow>
        <sphereGeometry args={[0.3, 8, 6]} />
        <meshStandardMaterial color="#34a034" />
      </instancedMesh>
      <instancedMesh ref={bushCRef} args={obstacleArgs} castShadow>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshStandardMaterial color="#27802a" />
      </instancedMesh>
      <instancedMesh ref={bushTopRef} args={obstacleArgs} castShadow>
        <sphereGeometry args={[0.35, 8, 6]} />
        <meshStandardMaterial color="#30a030" />
      </instancedMesh>
    </>
  )
}

function RuntimeCoins() {
  const torusRef = useRef<THREE.InstancedMesh>(null)
  const circleRef = useRef<THREE.InstancedMesh>(null)
  const coinMaterialRef = useRef<THREE.MeshStandardMaterial>(null)
  const object = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime
    const magnetActive = gameRuntime.isMagnetActive()
    if (coinMaterialRef.current) {
      coinMaterialRef.current.emissiveIntensity = magnetActive ? 0.8 : 0.3
    }

    let count = 0
    const coins = gameRuntime.coins
    for (let i = 0; i < coins.length; i++) {
      const coin = coins[i]
      if (!coin.active) continue
      const x = LANE_POSITIONS[coin.lane + 1]
      const y = coin.y + 0.8 + Math.sin(elapsed * 4 + coin.z) * 0.1
      const rotationY = elapsed * 3
      setInstance(torusRef.current, object, count, [x, y, coin.z], [0, rotationY, 0])
      setInstance(circleRef.current, object, count, [x, y, coin.z], [Math.PI / 2, rotationY, 0])
      count++
    }

    finishMesh(torusRef.current, count)
    finishMesh(circleRef.current, count)
  })

  return (
    <>
      <instancedMesh ref={torusRef} args={coinArgs}>
        <torusGeometry args={[0.18, 0.06, 8, 16]} />
        <meshStandardMaterial
          ref={coinMaterialRef}
          color={COLORS.coin}
          metalness={0.8}
          roughness={0.2}
          emissive={COLORS.coin}
          emissiveIntensity={0.3}
        />
      </instancedMesh>
      <instancedMesh ref={circleRef} args={coinArgs}>
        <circleGeometry args={[0.12, 8]} />
        <meshStandardMaterial
          color="#FFC000"
          metalness={0.9}
          roughness={0.1}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </>
  )
}

function RuntimePowerUps() {
  const shieldCoreRef = useRef<THREE.InstancedMesh>(null)
  const shieldGlowRef = useRef<THREE.InstancedMesh>(null)
  const magnetBodyRef = useRef<THREE.InstancedMesh>(null)
  const magnetPoleARef = useRef<THREE.InstancedMesh>(null)
  const magnetPoleBRef = useRef<THREE.InstancedMesh>(null)
  const boostCoreRef = useRef<THREE.InstancedMesh>(null)
  const boostGlowRef = useRef<THREE.InstancedMesh>(null)
  const object = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime
    let shield = 0
    let magnet = 0
    let boost = 0
    const powerUps = gameRuntime.powerUps

    for (let i = 0; i < powerUps.length; i++) {
      const powerUp = powerUps[i]
      if (!powerUp.active) continue
      const x = LANE_POSITIONS[powerUp.lane + 1]
      const y = powerUp.y + 1 + Math.sin(elapsed * 3) * 0.15
      const rotationY = elapsed * 2

      if (powerUp.variant === 'shield') {
        setInstance(shieldCoreRef.current, object, shield, [x, y, powerUp.z], [0, rotationY, 0])
        setInstance(shieldGlowRef.current, object, shield, [x, y, powerUp.z], [0, rotationY, 0])
        shield++
      } else if (powerUp.variant === 'magnet') {
        setInstance(magnetBodyRef.current, object, magnet, [x, y, powerUp.z], [0, rotationY, 0])
        setInstance(magnetPoleARef.current, object, magnet, [x - 0.18, y - 0.08, powerUp.z], [0, rotationY, 0])
        setInstance(magnetPoleBRef.current, object, magnet, [x + 0.18, y - 0.08, powerUp.z], [0, rotationY, 0])
        magnet++
      } else {
        setInstance(boostCoreRef.current, object, boost, [x, y, powerUp.z], [0, rotationY, 0])
        setInstance(boostGlowRef.current, object, boost, [x, y, powerUp.z], [0, rotationY, 0])
        boost++
      }
    }

    finishMesh(shieldCoreRef.current, shield)
    finishMesh(shieldGlowRef.current, shield)
    finishMesh(magnetBodyRef.current, magnet)
    finishMesh(magnetPoleARef.current, magnet)
    finishMesh(magnetPoleBRef.current, magnet)
    finishMesh(boostCoreRef.current, boost)
    finishMesh(boostGlowRef.current, boost)
  })

  return (
    <>
      <instancedMesh ref={shieldCoreRef} args={powerUpArgs}>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial
          color={COLORS.shield}
          transparent
          opacity={0.7}
          emissive={COLORS.shield}
          emissiveIntensity={0.5}
        />
      </instancedMesh>
      <instancedMesh ref={shieldGlowRef} args={powerUpArgs}>
        <octahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial
          color={COLORS.shield}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      <instancedMesh ref={magnetBodyRef} args={powerUpArgs}>
        <torusGeometry args={[0.18, 0.06, 8, 12, Math.PI]} />
        <meshStandardMaterial color={COLORS.magnet} emissive={COLORS.magnet} emissiveIntensity={0.5} />
      </instancedMesh>
      <instancedMesh ref={magnetPoleARef} args={powerUpArgs}>
        <boxGeometry args={[0.1, 0.16, 0.1]} />
        <meshStandardMaterial color="#CC0000" emissive="#550000" emissiveIntensity={0.3} />
      </instancedMesh>
      <instancedMesh ref={magnetPoleBRef} args={powerUpArgs}>
        <boxGeometry args={[0.1, 0.16, 0.1]} />
        <meshStandardMaterial color="#0000CC" emissive="#000055" emissiveIntensity={0.3} />
      </instancedMesh>

      <instancedMesh ref={boostCoreRef} args={powerUpArgs}>
        <coneGeometry args={[0.2, 0.5, 3]} />
        <meshStandardMaterial color={COLORS.boost} emissive={COLORS.boost} emissiveIntensity={0.6} />
      </instancedMesh>
      <instancedMesh ref={boostGlowRef} args={powerUpArgs}>
        <sphereGeometry args={[0.3, 8, 6]} />
        <meshStandardMaterial
          color={COLORS.boost}
          transparent
          opacity={0.15}
          emissive={COLORS.boost}
          emissiveIntensity={0.3}
        />
      </instancedMesh>
    </>
  )
}

function particleColor(type: ParticleType) {
  if (type === 'coin') return COLORS.coin
  if (type === 'shield') return COLORS.shield
  if (type === 'magnet') return COLORS.magnet
  return COLORS.boost
}

function RuntimeParticles() {
  const coinRef = useRef<THREE.InstancedMesh>(null)
  const shieldRef = useRef<THREE.InstancedMesh>(null)
  const magnetRef = useRef<THREE.InstancedMesh>(null)
  const boostRef = useRef<THREE.InstancedMesh>(null)
  const object = useMemo(() => new THREE.Object3D(), [])

  useFrame(() => {
    let coin = 0
    let shield = 0
    let magnet = 0
    let boost = 0

    const bursts = gameRuntime.particleBursts
    for (let i = 0; i < bursts.length; i++) {
      const burst = bursts[i]
      if (!burst.active) continue

      const spread = burst.time * 2
      const scale = Math.max(0.01, 1 - burst.time)
      for (let p = 0; p < ENTITY_CAPS.particlesPerBurst; p++) {
        const angle = (p / ENTITY_CAPS.particlesPerBurst) * Math.PI * 2
        const px = burst.x + Math.cos(angle) * spread
        const py = burst.y + Math.sin(angle) * spread * 0.5 + burst.time * 1.5
        const pz = burst.z + Math.sin(angle + 1) * spread * 0.3
        const targetRef =
          burst.type === 'coin'
            ? coinRef.current
            : burst.type === 'shield'
            ? shieldRef.current
            : burst.type === 'magnet'
            ? magnetRef.current
            : boostRef.current

        if (burst.type === 'coin') {
          setInstance(targetRef, object, coin++, [px, py, pz], [0, 0, 0], [scale, scale, scale])
        } else if (burst.type === 'shield') {
          setInstance(targetRef, object, shield++, [px, py, pz], [0, 0, 0], [scale, scale, scale])
        } else if (burst.type === 'magnet') {
          setInstance(targetRef, object, magnet++, [px, py, pz], [0, 0, 0], [scale, scale, scale])
        } else {
          setInstance(targetRef, object, boost++, [px, py, pz], [0, 0, 0], [scale, scale, scale])
        }
      }
    }

    finishMesh(coinRef.current, coin)
    finishMesh(shieldRef.current, shield)
    finishMesh(magnetRef.current, magnet)
    finishMesh(boostRef.current, boost)
  })

  return (
    <>
      {(['coin', 'shield', 'magnet', 'boost'] as ParticleType[]).map((type) => {
        const ref = type === 'coin' ? coinRef : type === 'shield' ? shieldRef : type === 'magnet' ? magnetRef : boostRef
        const color = particleColor(type)
        return (
          <instancedMesh key={type} ref={ref} args={particleArgs}>
            <sphereGeometry args={[0.05, 4, 4]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.9}
              transparent
              opacity={0.8}
            />
          </instancedMesh>
        )
      })}
    </>
  )
}

export default function RuntimeEntities() {
  return (
    <>
      <RuntimeObstacles />
      <RuntimeCoins />
      <RuntimePowerUps />
      <RuntimeParticles />
    </>
  )
}
