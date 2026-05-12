import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store'
import { COLORS } from '../constants'

import Sky from './Sky'
import Environment from './Environment'
import Shadows from './Shadows'
import Bird from './Bird'
import Road from './Road'
import RuntimeEntities from './RuntimeEntities'
import PerfOverlay from './PerfOverlay'
import GameLoop from '../systems/GameLoop'

function Scene() {
  const phase = useGameStore((s) => s.phase)

  return (
    <>
      <Sky />
      <fog attach="fog" args={[COLORS.fog, 30, 100]} />

      <Environment />
      <Road />
      <Shadows />

      {(phase === 'running' || phase === 'gameover') && <Bird />}

      <RuntimeEntities />

      {/* Systems */}
      <GameLoop />
      <PerfOverlay />
    </>
  )
}

export default function Game() {
  return (
    <Canvas
      shadows
      camera={{
        position: [0, 3.5, -5],
        fov: 65,
        near: 0.1,
        far: 500,
      }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%' }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 1, 10)
      }}
    >
      <Scene />
    </Canvas>
  )
}
