import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store'
import { LANE_POSITIONS, JUMP_HEIGHT, JUMP_DURATION, SLIDE_DURATION, COLORS, BIRD_Z } from '../constants'

export default function Bird() {
  const groupRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)
  const leftWingRef = useRef<THREE.Mesh>(null)
  const rightWingRef = useRef<THREE.Mesh>(null)
  const leftLegRef = useRef<THREE.Mesh>(null)
  const rightLegRef = useRef<THREE.Mesh>(null)
  const shieldRef = useRef<THREE.Mesh>(null)
  const boostRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (!groupRef.current || !bodyRef.current) return

    // Read transient values directly from store to avoid re-renders
    const s = useGameStore.getState()
    const time = state.clock.elapsedTime

    // Lane position (smooth lerp)
    const targetX = LANE_POSITIONS[s.targetLane + 1]
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      Math.min(1, delta * 12)
    )

    // Y position
    let targetY = 0.5
    if (s.phase === 'sky') {
      targetY = 5 + s.skyVerticalPos
    } else if (s.isJumping) {
      const t = s.jumpTime / JUMP_DURATION
      if (t >= 1) {
        useGameStore.setState({ isJumping: false, jumpTime: 0 })
        targetY = 0.5
      } else {
        targetY = 0.5 + JUMP_HEIGHT * Math.sin(t * Math.PI)
      }
    } else if (s.isSliding) {
      const t = s.slideTime / SLIDE_DURATION
      if (t >= 1) {
        useGameStore.setState({ isSliding: false, slideTime: 0 })
      }
      targetY = 0.25
    }

    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 15)
    )
    groupRef.current.position.z = BIRD_Z

    // Slide squish
    const slideScale = s.isSliding ? 0.6 : 1
    bodyRef.current.scale.y = THREE.MathUtils.lerp(bodyRef.current.scale.y, slideScale, delta * 12)
    bodyRef.current.scale.x = THREE.MathUtils.lerp(bodyRef.current.scale.x, s.isSliding ? 1.3 : 1, delta * 12)
    bodyRef.current.scale.z = THREE.MathUtils.lerp(bodyRef.current.scale.z, s.isSliding ? 1.3 : 1, delta * 12)

    // Wing flapping
    if (leftWingRef.current && rightWingRef.current) {
      const flapSpeed = s.phase === 'sky' ? 12 : (s.isJumping ? 15 : 8)
      const flapAmount = s.phase === 'sky' ? 0.6 : (s.isJumping ? 0.8 : 0.3)
      const flap = Math.sin(time * flapSpeed) * flapAmount
      leftWingRef.current.rotation.z = 0.3 + flap
      rightWingRef.current.rotation.z = -0.3 - flap
    }

    // Leg running animation
    if (leftLegRef.current && rightLegRef.current) {
      if (!s.isJumping && !s.isSliding && s.phase !== 'sky') {
        const legSwing = Math.sin(time * 16) * 0.4
        leftLegRef.current.rotation.x = legSwing
        rightLegRef.current.rotation.x = -legSwing
      } else {
        leftLegRef.current.rotation.x = s.isJumping ? -0.5 : 0
        rightLegRef.current.rotation.x = s.isJumping ? -0.3 : 0
      }
    }

    // Body bobbing
    if (!s.isJumping && !s.isSliding) {
      bodyRef.current.position.y = Math.sin(time * 16) * 0.03
      bodyRef.current.rotation.z = Math.sin(time * 8) * 0.02
    }

    // Invincibility flash
    groupRef.current.visible = s.invincible > 0 ? Math.sin(s.invincible * 20) > 0 : true

    // Shield visibility
    if (shieldRef.current) shieldRef.current.visible = s.shield > 0
    if (boostRef.current) boostRef.current.visible = s.boost > 0
  })

  return (
    <group ref={groupRef} position={[0, 0.5, BIRD_Z]}>
      <group ref={bodyRef}>
        {/* Body */}
        <mesh castShadow>
          <sphereGeometry args={[0.35, 12, 10]} />
          <meshStandardMaterial color={COLORS.birdBody} />
        </mesh>

        {/* Belly */}
        <mesh position={[0, -0.05, 0.15]} castShadow>
          <sphereGeometry args={[0.22, 10, 8]} />
          <meshStandardMaterial color="#FFB088" />
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.35, 0.1]} castShadow>
          <sphereGeometry args={[0.22, 10, 8]} />
          <meshStandardMaterial color={COLORS.birdBody} />
        </mesh>

        {/* Beak */}
        <mesh position={[0, 0.3, 0.35]} rotation={[0.3, 0, 0]}>
          <coneGeometry args={[0.08, 0.2, 6]} />
          <meshStandardMaterial color={COLORS.birdBeak} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.1, 0.4, 0.22]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color={COLORS.birdEye} />
        </mesh>
        <mesh position={[0.1, 0.4, 0.22]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color={COLORS.birdEye} />
        </mesh>

        {/* Pupils */}
        <mesh position={[-0.1, 0.41, 0.27]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshStandardMaterial color={COLORS.birdPupil} />
        </mesh>
        <mesh position={[0.1, 0.41, 0.27]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshStandardMaterial color={COLORS.birdPupil} />
        </mesh>

        {/* Wings */}
        <mesh ref={leftWingRef} position={[-0.35, 0.05, -0.05]} castShadow>
          <boxGeometry args={[0.35, 0.08, 0.25]} />
          <meshStandardMaterial color={COLORS.birdWing} />
        </mesh>
        <mesh ref={rightWingRef} position={[0.35, 0.05, -0.05]} castShadow>
          <boxGeometry args={[0.35, 0.08, 0.25]} />
          <meshStandardMaterial color={COLORS.birdWing} />
        </mesh>

        {/* Tail */}
        <mesh position={[0, 0.1, -0.35]} rotation={[-0.5, 0, 0]}>
          <coneGeometry args={[0.12, 0.25, 4]} />
          <meshStandardMaterial color={COLORS.birdWing} />
        </mesh>

        {/* Legs */}
        <mesh ref={leftLegRef} position={[-0.12, -0.35, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.25, 4]} />
          <meshStandardMaterial color="#E8A030" />
        </mesh>
        <mesh ref={rightLegRef} position={[0.12, -0.35, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.25, 4]} />
          <meshStandardMaterial color="#E8A030" />
        </mesh>

        {/* Feet */}
        <mesh position={[-0.12, -0.48, 0.03]}>
          <boxGeometry args={[0.06, 0.02, 0.1]} />
          <meshStandardMaterial color="#E8A030" />
        </mesh>
        <mesh position={[0.12, -0.48, 0.03]}>
          <boxGeometry args={[0.06, 0.02, 0.1]} />
          <meshStandardMaterial color="#E8A030" />
        </mesh>

        {/* Shield effect — always mounted, visibility toggled via ref */}
        <mesh ref={shieldRef} visible={false}>
          <sphereGeometry args={[0.7, 16, 12]} />
          <meshStandardMaterial
            color={COLORS.shield}
            transparent
            opacity={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Boost glow — always mounted, visibility toggled via ref */}
        <mesh ref={boostRef} visible={false}>
          <sphereGeometry args={[0.55, 12, 8]} />
          <meshStandardMaterial
            color={COLORS.boost}
            transparent
            opacity={0.15}
            emissive={COLORS.boost}
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
    </group>
  )
}
