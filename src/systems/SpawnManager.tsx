import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore, nextId } from '../store'
import { SPAWN_DISTANCE } from '../constants'
import { Lane } from '../types'

export default function SpawnManager() {
  const lastSpawnZ = useRef(SPAWN_DISTANCE)
  const lastCoinZ = useRef(SPAWN_DISTANCE * 0.5)
  const lastPowerUpZ = useRef(SPAWN_DISTANCE * 1.5)
  const lastCloudZ = useRef(SPAWN_DISTANCE)

  useFrame(() => {
    const state = useGameStore.getState()
    if (state.phase !== 'running' && state.phase !== 'sky') return

    const speed = state.speed
    const difficulty = Math.min(1, state.distance / 2000) // 0 to 1 over 2000m

    // Ground phase spawning
    if (state.phase === 'running') {
      // Spawn obstacles
      const obstacleGap = Math.max(8, 18 - difficulty * 10)
      const furthestObstacle = state.obstacles.reduce((max, o) => Math.max(max, o.z), 0)

      if (furthestObstacle < SPAWN_DISTANCE - obstacleGap) {
        const numLanes = Math.random() < difficulty * 0.5 ? 2 : 1
        const lanes = getRandomLanes(numLanes)
        const variants = ['rock', 'log', 'bush', 'tallBush']

        lanes.forEach((lane) => {
          state.spawnObstacle({
            id: nextId(),
            type: 'obstacle',
            lane,
            z: SPAWN_DISTANCE + Math.random() * 5,
            y: 0,
            variant: variants[Math.floor(Math.random() * variants.length)],
          })
        })
        lastSpawnZ.current = SPAWN_DISTANCE
      }

      // Spawn coins
      const furthestCoin = state.coinObjects.reduce((max, c) => Math.max(max, c.z), 0)
      if (furthestCoin < SPAWN_DISTANCE - 5) {
        const lane = getRandomLane()
        const count = 3 + Math.floor(Math.random() * 4)
        for (let i = 0; i < count; i++) {
          state.spawnCoin({
            id: nextId(),
            type: 'coin',
            lane,
            z: SPAWN_DISTANCE + i * 2.5,
            y: 0,
          })
        }
      }

      // Spawn power-ups (rare)
      const furthestPowerUp = state.powerUps.reduce((max, p) => Math.max(max, p.z), 0)
      if (furthestPowerUp < SPAWN_DISTANCE - 30 && Math.random() < 0.02) {
        const types = ['shield', 'magnet', 'boost'] as const
        const type = types[Math.floor(Math.random() * types.length)]
        state.spawnPowerUp({
          id: nextId(),
          type: 'powerup',
          lane: getRandomLane(),
          z: SPAWN_DISTANCE + 10,
          y: 0,
          variant: type,
        })
      }
    }

    // Sky phase spawning
    if (state.phase === 'sky') {
      const furthestCloud = state.cloudObstacles.reduce((max, c) => Math.max(max, c.z), 0)
      if (furthestCloud < SPAWN_DISTANCE - 10) {
        const lane = getRandomLane()
        const y = 3 + (Math.random() - 0.5) * 5
        state.spawnCloud({
          id: nextId(),
          type: 'cloud',
          lane,
          z: SPAWN_DISTANCE,
          y,
        })
      }

      // Sky coins
      const furthestSkyCoin = state.coinObjects.reduce((max, c) => Math.max(max, c.z), 0)
      if (furthestSkyCoin < SPAWN_DISTANCE - 6) {
        const lane = getRandomLane()
        for (let i = 0; i < 3; i++) {
          state.spawnCoin({
            id: nextId(),
            type: 'coin',
            lane,
            z: SPAWN_DISTANCE + i * 2.5,
            y: 3 + (Math.random() - 0.5) * 3,
          })
        }
      }
    }
  })

  return null
}

function getRandomLane(): Lane {
  const lanes: Lane[] = [-1, 0, 1]
  return lanes[Math.floor(Math.random() * lanes.length)]
}

function getRandomLanes(count: number): Lane[] {
  const all: Lane[] = [-1, 0, 1]
  const shuffled = [...all].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
