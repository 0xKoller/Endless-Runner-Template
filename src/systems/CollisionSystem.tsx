import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../store'
import {
  LANE_POSITIONS, BIRD_Z, JUMP_HEIGHT, JUMP_DURATION,
  MAGNET_RADIUS,
} from '../constants'

interface AABB {
  minX: number; maxX: number
  minY: number; maxY: number
  minZ: number; maxZ: number
}

function intersects(a: AABB, b: AABB): boolean {
  return (
    a.minX <= b.maxX && a.maxX >= b.minX &&
    a.minY <= b.maxY && a.maxY >= b.minY &&
    a.minZ <= b.maxZ && a.maxZ >= b.minZ
  )
}

export default function CollisionSystem() {
  useFrame(() => {
    const state = useGameStore.getState()
    if (state.phase !== 'running') return

    // Bird bounding box
    const birdX = LANE_POSITIONS[state.targetLane + 1]
    let birdY = 0.5
    if (state.isJumping) {
      const t = state.jumpTime / JUMP_DURATION
      birdY = 0.5 + JUMP_HEIGHT * Math.sin(Math.min(t, 1) * Math.PI)
    } else if (state.isSliding) {
      birdY = 0.25
    }

    const birdHalfW = 0.3
    const birdHalfH = state.isSliding ? 0.15 : 0.35
    const birdHalfD = 0.3

    const birdBox: AABB = {
      minX: birdX - birdHalfW,
      maxX: birdX + birdHalfW,
      minY: birdY - birdHalfH,
      maxY: birdY + birdHalfH,
      minZ: BIRD_Z - birdHalfD,
      maxZ: BIRD_Z + birdHalfD,
    }

    // Check obstacles
    for (const obs of state.obstacles) {
      if (Math.abs(obs.z - BIRD_Z) > 2) continue

      const ox = LANE_POSITIONS[obs.lane + 1]
      let obsH = 0.5
      let obsMinY = 0
      if (obs.variant === 'tallBush') { obsH = 1.5; obsMinY = 0 }
      else if (obs.variant === 'log') { obsH = 0.4; obsMinY = 0 }
      else if (obs.variant === 'rock') { obsH = 0.6; obsMinY = 0 }

      const obsBox: AABB = {
        minX: ox - 0.5,
        maxX: ox + 0.5,
        minY: obsMinY,
        maxY: obsMinY + obsH,
        minZ: obs.z - 0.5,
        maxZ: obs.z + 0.5,
      }

      if (intersects(birdBox, obsBox)) {
        state.hit()
        // Remove obstacle after hit
        useGameStore.setState({
          obstacles: state.obstacles.filter((o) => o.id !== obs.id),
        })
        break
      }
    }

    // Check coins
    const magnetActive = state.magnet > 0
    for (const coin of state.coinObjects) {
      if (coin.collected) continue
      if (coin.z > BIRD_Z + 5 || coin.z < BIRD_Z - 2) continue

      const cx = LANE_POSITIONS[coin.lane + 1]
      const coinY = coin.y + 0.8

      // Magnet attraction
      if (magnetActive) {
        const dist = Math.sqrt(
          (cx - birdX) ** 2 + (coinY - birdY) ** 2 + (coin.z - BIRD_Z) ** 2
        )
        if (dist < MAGNET_RADIUS) {
          state.collectCoin(coin.id)
          state.addParticle({ x: cx, y: coinY, z: coin.z, type: 'coin' })
          continue
        }
      }

      const coinBox: AABB = {
        minX: cx - 0.25,
        maxX: cx + 0.25,
        minY: coinY - 0.25,
        maxY: coinY + 0.25,
        minZ: coin.z - 0.25,
        maxZ: coin.z + 0.25,
      }

      if (intersects(birdBox, coinBox)) {
        state.collectCoin(coin.id)
        state.addParticle({ x: cx, y: coinY, z: coin.z, type: 'coin' })
      }
    }

    // Check power-ups
    for (const pu of state.powerUps) {
      if (Math.abs(pu.z - BIRD_Z) > 2) continue

      const px = LANE_POSITIONS[pu.lane + 1]
      const puBox: AABB = {
        minX: px - 0.4,
        maxX: px + 0.4,
        minY: pu.y + 0.6,
        maxY: pu.y + 1.4,
        minZ: pu.z - 0.4,
        maxZ: pu.z + 0.4,
      }

      if (intersects(birdBox, puBox)) {
        state.collectPowerUp(pu.id, pu.variant as any)
        state.addParticle({ x: px, y: pu.y + 1, z: pu.z, type: pu.variant || 'shield' })
      }
    }
  })

  return null
}
