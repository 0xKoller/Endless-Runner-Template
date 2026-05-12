import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { gameRuntime } from '../runtime/GameRuntime'
import { COLORS, LANE_WIDTH, ROAD_SEGMENT_LENGTH, ROAD_SEGMENTS } from '../constants'

const roadArgs = [undefined, undefined, ROAD_SEGMENTS] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]
const laneArgs = [undefined, undefined, ROAD_SEGMENTS * 2] as unknown as [
  THREE.BufferGeometry,
  THREE.Material,
  number,
]

function setPlaneInstance(mesh: THREE.InstancedMesh | null, object: THREE.Object3D, index: number, x: number, z: number) {
  if (!mesh) return
  object.position.set(x, 0, z)
  object.rotation.set(-Math.PI / 2, 0, 0)
  object.scale.set(1, 1, 1)
  object.updateMatrix()
  mesh.setMatrixAt(index, object.matrix)
}

function updateMesh(mesh: THREE.InstancedMesh | null, count: number) {
  if (!mesh) return
  mesh.count = count
  mesh.instanceMatrix.needsUpdate = true
}

export default function Road() {
  const roadRef = useRef<THREE.InstancedMesh>(null)
  const dividerRef = useRef<THREE.InstancedMesh>(null)
  const edgeRef = useRef<THREE.InstancedMesh>(null)
  const object = useMemo(() => new THREE.Object3D(), [])
  const segmentZs = useMemo(() => {
    const values = new Float32Array(ROAD_SEGMENTS)
    for (let i = 0; i < ROAD_SEGMENTS; i++) {
      values[i] = i * ROAD_SEGMENT_LENGTH - ROAD_SEGMENT_LENGTH
    }
    return values
  }, [])
  const roadWidth = LANE_WIDTH * 3.2

  useFrame((_, delta) => {
    const travel = gameRuntime.isRunning() ? gameRuntime.getSpeed() * Math.min(delta, 0.05) : 0
    let laneIndex = 0

    for (let i = 0; i < ROAD_SEGMENTS; i++) {
      if (travel > 0) {
        segmentZs[i] -= travel
        if (segmentZs[i] < -ROAD_SEGMENT_LENGTH) {
          segmentZs[i] += ROAD_SEGMENTS * ROAD_SEGMENT_LENGTH
        }
      }

      setPlaneInstance(roadRef.current, object, i, 0, segmentZs[i])
      setPlaneInstance(dividerRef.current, object, laneIndex++, -LANE_WIDTH, segmentZs[i])
      setPlaneInstance(dividerRef.current, object, laneIndex++, LANE_WIDTH, segmentZs[i])
      setPlaneInstance(edgeRef.current, object, i * 2, -roadWidth / 2, segmentZs[i])
      setPlaneInstance(edgeRef.current, object, i * 2 + 1, roadWidth / 2, segmentZs[i])
    }

    updateMesh(roadRef.current, ROAD_SEGMENTS)
    updateMesh(dividerRef.current, ROAD_SEGMENTS * 2)
    updateMesh(edgeRef.current, ROAD_SEGMENTS * 2)
  })

  return (
    <>
      <instancedMesh ref={roadRef} args={roadArgs} receiveShadow>
        <planeGeometry args={[roadWidth, ROAD_SEGMENT_LENGTH]} />
        <meshStandardMaterial color={COLORS.road} roughness={0.9} />
      </instancedMesh>

      <instancedMesh ref={dividerRef} args={laneArgs} receiveShadow>
        <planeGeometry args={[0.08, ROAD_SEGMENT_LENGTH]} />
        <meshStandardMaterial color={COLORS.roadLine} />
      </instancedMesh>

      <instancedMesh ref={edgeRef} args={laneArgs} receiveShadow>
        <planeGeometry args={[0.15, ROAD_SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#6B5210" />
      </instancedMesh>
    </>
  )
}
