import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store'
import { COLORS } from '../constants'

import Sky from './Sky'
import Environment from './Environment'
import Shadows from './Shadows'
import Bird from './Bird'
import Road from './Road'
import Obstacle from './Obstacle'
import Coin from './Coin'
import PowerUp from './PowerUp'
import SkyPhase from './SkyPhase'
import CloudObstacle from './CloudObstacle'
import Particles from './Particles'
import GameLoop from '../systems/GameLoop'
import SpawnManager from '../systems/SpawnManager'
import CollisionSystem from '../systems/CollisionSystem'

function Scene() {
  const obstacles = useGameStore((s) => s.obstacles)
  const coinObjects = useGameStore((s) => s.coinObjects)
  const powerUps = useGameStore((s) => s.powerUps)
  const cloudObstacles = useGameStore((s) => s.cloudObstacles)
  const phase = useGameStore((s) => s.phase)

  return (
    <>
      <Sky />
      <fog attach="fog" args={[COLORS.fog, 30, 100]} />

      <Environment />
      <Road />
      <Shadows />

      {(phase === 'running' || phase === 'sky' || phase === 'gameover') && <Bird />}

      {/* Ground obstacles — hide during sky phase */}
      {phase !== 'sky' && obstacles.map((o) => (
        <Obstacle key={o.id} data={o} />
      ))}

      {/* Coins */}
      {coinObjects.map((c) => (
        <Coin key={c.id} data={c} />
      ))}

      {/* Power-ups */}
      {powerUps.map((p) => (
        <PowerUp key={p.id} data={p} />
      ))}

      {/* Sky phase */}
      <SkyPhase />
      {cloudObstacles.map((c) => (
        <CloudObstacle key={c.id} data={c} />
      ))}

      {/* Particles */}
      <Particles />

      {/* Systems */}
      <GameLoop />
      <SpawnManager />
      <CollisionSystem />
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
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      style={{ width: '100%', height: '100%' }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 1, 10)
      }}
    >
      <Scene />
    </Canvas>
  )
}
