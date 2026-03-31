import { LANE_POSITIONS, COLORS } from '../constants'
import { WorldObject } from '../types'

export default function CloudObstacle({ data }: { data: WorldObject }) {
  const x = LANE_POSITIONS[data.lane + 1]

  return (
    <group position={[x, data.y, data.z]}>
      {/* Dense cloud obstacle — tinted to look stormy */}
      <mesh>
        <sphereGeometry args={[0.8, 10, 8]} />
        <meshStandardMaterial color="#A0A8B0" roughness={1} />
      </mesh>
      <mesh position={[0.5, 0.1, 0.2]}>
        <sphereGeometry args={[0.5, 8, 6]} />
        <meshStandardMaterial color="#B0B8C0" roughness={1} />
      </mesh>
      <mesh position={[-0.4, -0.1, -0.15]}>
        <sphereGeometry args={[0.55, 8, 6]} />
        <meshStandardMaterial color="#98A0A8" roughness={1} />
      </mesh>
    </group>
  )
}
