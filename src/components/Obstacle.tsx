import { LANE_POSITIONS } from '../constants'
import { WorldObject } from '../types'

function Rock({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <dodecahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#808080" roughness={0.8} />
      </mesh>
      <mesh position={[0.2, 0.2, 0.15]} castShadow>
        <dodecahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#6e6e6e" roughness={0.9} />
      </mesh>
      <mesh position={[-0.15, 0.15, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#929292" roughness={0.85} />
      </mesh>
    </group>
  )
}

function Log({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 1.8, 8]} />
        <meshStandardMaterial color="#6B3E12" roughness={0.9} />
      </mesh>
      {/* Log rings */}
      <mesh position={[0.9, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.19, 0.19, 0.02, 8]} />
        <meshStandardMaterial color="#8B5A2B" />
      </mesh>
      <mesh position={[-0.9, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.19, 0.19, 0.02, 8]} />
        <meshStandardMaterial color="#8B5A2B" />
      </mesh>
    </group>
  )
}

function Bush({ position, tall }: { position: [number, number, number]; tall?: boolean }) {
  const height = tall ? 1.5 : 0.8
  return (
    <group position={position}>
      <mesh position={[0, height * 0.4, 0]} castShadow>
        <sphereGeometry args={[0.4, 8, 6]} />
        <meshStandardMaterial color="#2d8c2d" />
      </mesh>
      <mesh position={[0.25, height * 0.35, 0.15]} castShadow>
        <sphereGeometry args={[0.3, 8, 6]} />
        <meshStandardMaterial color="#34a034" />
      </mesh>
      <mesh position={[-0.2, height * 0.3, -0.1]} castShadow>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshStandardMaterial color="#27802a" />
      </mesh>
      {tall && (
        <mesh position={[0, height * 0.7, 0]} castShadow>
          <sphereGeometry args={[0.35, 8, 6]} />
          <meshStandardMaterial color="#30a030" />
        </mesh>
      )}
    </group>
  )
}

export default function Obstacle({ data }: { data: WorldObject }) {
  const pos: [number, number, number] = [LANE_POSITIONS[data.lane + 1], data.y, data.z]

  switch (data.variant) {
    case 'rock':
      return <Rock position={pos} />
    case 'log':
      return <Log position={pos} />
    case 'bush':
      return <Bush position={pos} />
    case 'tallBush':
      return <Bush position={pos} tall />
    default:
      return <Rock position={pos} />
  }
}
