import { SoundType } from '../audio'
import {
  BASE_SPEED,
  BOOST_DURATION,
  BOOST_MULTIPLIER,
  BIRD_Z,
  DESPAWN_DISTANCE,
  INVINCIBILITY_TIME,
  JUMP_DURATION,
  JUMP_HEIGHT,
  LANE_POSITIONS,
  MAGNET_DURATION,
  MAGNET_RADIUS,
  MAX_SPEED,
  SHIELD_DURATION,
  SLIDE_DURATION,
  SPAWN_DISTANCE,
  SPEED_INCREMENT,
  STARTING_LIVES,
} from '../constants'
import { Lane, Phase, PowerUpType } from '../types'

export const ENTITY_CAPS = {
  obstacles: 48,
  coins: 120,
  powerUps: 12,
  particleBursts: 32,
  particlesPerBurst: 8,
} as const

export type ObstacleVariant = 'rock' | 'log' | 'bush' | 'tallBush'
export type ParticleType = PowerUpType | 'coin'

export interface RuntimeObstacle {
  active: boolean
  lane: Lane
  z: number
  y: number
  variant: ObstacleVariant
}

export interface RuntimeCoin {
  active: boolean
  lane: Lane
  z: number
  y: number
}

export interface RuntimePowerUp {
  active: boolean
  lane: Lane
  z: number
  y: number
  variant: PowerUpType
}

export interface RuntimeParticleBurst {
  active: boolean
  x: number
  y: number
  z: number
  type: ParticleType
  time: number
}

export interface RuntimePlayerState {
  targetLane: Lane
  isJumping: boolean
  isSliding: boolean
  jumpTime: number
  slideTime: number
  playerY: number
  invincible: number
  shield: number
  boost: number
}

export interface RuntimeSnapshot {
  phase: Phase
  coins: number
  distance: number
  lives: number
  highScore: number
  speed: number
  shield: number
  magnet: number
  boost: number
  invincible: number
}

export interface RuntimePoolStats {
  obstacles: number
  coins: number
  powerUps: number
  particleBursts: number
}

export interface RuntimeEvent {
  type: 'sound'
  sound: SoundType
}

interface AABB {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

const OBSTACLE_VARIANTS: ObstacleVariant[] = ['rock', 'log', 'bush', 'tallBush']
const POWER_UP_TYPES: PowerUpType[] = ['shield', 'magnet', 'boost']
const EMPTY_EVENTS: RuntimeEvent[] = []

function intersects(a: AABB, b: AABB): boolean {
  return (
    a.minX <= b.maxX &&
    a.maxX >= b.minX &&
    a.minY <= b.maxY &&
    a.maxY >= b.minY &&
    a.minZ <= b.maxZ &&
    a.maxZ >= b.minZ
  )
}

function getRandomLane(): Lane {
  const value = Math.floor(Math.random() * 3)
  return value === 0 ? -1 : value === 1 ? 0 : 1
}

function getSecondLane(first: Lane): Lane {
  if (first === -1) return Math.random() < 0.5 ? 0 : 1
  if (first === 0) return Math.random() < 0.5 ? -1 : 1
  return Math.random() < 0.5 ? -1 : 0
}

function countActive<T extends { active: boolean }>(items: readonly T[]): number {
  let count = 0
  for (let i = 0; i < items.length; i++) {
    if (items[i].active) count++
  }
  return count
}

class GameRuntime {
  readonly obstacles: RuntimeObstacle[] = Array.from({ length: ENTITY_CAPS.obstacles }, () => ({
    active: false,
    lane: 0 as Lane,
    z: 0,
    y: 0,
    variant: 'rock' as ObstacleVariant,
  }))

  readonly coins: RuntimeCoin[] = Array.from({ length: ENTITY_CAPS.coins }, () => ({
    active: false,
    lane: 0 as Lane,
    z: 0,
    y: 0,
  }))

  readonly powerUps: RuntimePowerUp[] = Array.from({ length: ENTITY_CAPS.powerUps }, () => ({
    active: false,
    lane: 0 as Lane,
    z: 0,
    y: 0,
    variant: 'shield' as PowerUpType,
  }))

  readonly particleBursts: RuntimeParticleBurst[] = Array.from(
    { length: ENTITY_CAPS.particleBursts },
    () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      type: 'coin' as ParticleType,
      time: 0,
    })
  )

  private phase: Phase = 'menu'
  private targetLane: Lane = 0
  private isJumping = false
  private isSliding = false
  private jumpTime = 0
  private slideTime = 0
  private playerY = 0.5

  private coinsCollected = 0
  private distance = 0
  private lives = STARTING_LIVES
  private highScore = 0
  private speed = BASE_SPEED
  private shield = 0
  private magnet = 0
  private boost = 0
  private invincible = 0

  private snapshotDirty = true
  private events: RuntimeEvent[] = []

  start(highScore: number) {
    this.resetState('running', highScore)
  }

  reset(highScore: number) {
    this.resetState('menu', highScore)
  }

  switchLane(dir: -1 | 1) {
    if (this.phase !== 'running') return
    const lane = Math.max(-1, Math.min(1, this.targetLane + dir)) as Lane
    if (lane !== this.targetLane) {
      this.targetLane = lane
    }
  }

  jump() {
    if (this.phase !== 'running' || this.isJumping || this.isSliding) return
    this.isJumping = true
    this.jumpTime = 0
    this.pushSound('jump')
  }

  slide() {
    if (this.phase !== 'running' || this.isJumping || this.isSliding) return
    this.isSliding = true
    this.slideTime = 0
    this.pushSound('slide')
  }

  step(delta: number) {
    if (this.phase !== 'running') return

    const clampedDelta = Math.min(delta, 0.05)
    const currentSpeed = this.speed
    const travel = currentSpeed * clampedDelta

    this.distance += travel
    if (this.boost <= 0) {
      this.speed = Math.min(MAX_SPEED, this.speed + SPEED_INCREMENT * clampedDelta)
    }

    this.updateTimers(clampedDelta, currentSpeed)
    this.movePools(travel, clampedDelta)
    this.spawnObjects()
    this.checkCollisions()
  }

  getPlayerState(): RuntimePlayerState {
    return {
      targetLane: this.targetLane,
      isJumping: this.isJumping,
      isSliding: this.isSliding,
      jumpTime: this.jumpTime,
      slideTime: this.slideTime,
      playerY: this.playerY,
      invincible: this.invincible,
      shield: this.shield,
      boost: this.boost,
    }
  }

  getSnapshot(): RuntimeSnapshot {
    return {
      phase: this.phase,
      coins: this.coinsCollected,
      distance: this.distance,
      lives: this.lives,
      highScore: this.highScore,
      speed: this.speed,
      shield: this.shield,
      magnet: this.magnet,
      boost: this.boost,
      invincible: this.invincible,
    }
  }

  getPoolStats(): RuntimePoolStats {
    return {
      obstacles: countActive(this.obstacles),
      coins: countActive(this.coins),
      powerUps: countActive(this.powerUps),
      particleBursts: countActive(this.particleBursts),
    }
  }

  isMagnetActive(): boolean {
    return this.magnet > 0
  }

  isRunning(): boolean {
    return this.phase === 'running'
  }

  getSpeed(): number {
    return this.speed
  }

  consumeEvents(): RuntimeEvent[] {
    if (this.events.length === 0) return EMPTY_EVENTS
    const events = this.events.slice()
    this.events.length = 0
    return events
  }

  consumeSnapshotDirty(): boolean {
    const dirty = this.snapshotDirty
    this.snapshotDirty = false
    return dirty
  }

  private resetState(phase: Phase, highScore: number) {
    this.phase = phase
    this.targetLane = 0
    this.isJumping = false
    this.isSliding = false
    this.jumpTime = 0
    this.slideTime = 0
    this.playerY = 0.5
    this.coinsCollected = 0
    this.distance = 0
    this.lives = STARTING_LIVES
    this.highScore = highScore
    this.speed = BASE_SPEED
    this.shield = 0
    this.magnet = 0
    this.boost = 0
    this.invincible = 0
    this.events.length = 0

    this.clearPool(this.obstacles)
    this.clearPool(this.coins)
    this.clearPool(this.powerUps)
    this.clearPool(this.particleBursts)
    this.markSnapshotDirty()
  }

  private clearPool<T extends { active: boolean }>(pool: T[]) {
    for (let i = 0; i < pool.length; i++) {
      pool[i].active = false
    }
  }

  private updateTimers(delta: number, currentSpeed: number) {
    if (this.shield > 0) this.shield = Math.max(0, this.shield - delta)
    if (this.magnet > 0) this.magnet = Math.max(0, this.magnet - delta)
    if (this.boost > 0) {
      this.boost = Math.max(0, this.boost - delta)
      if (this.boost === 0) {
        const speedTime = currentSpeed > 0 ? this.distance / currentSpeed : 0
        this.speed = Math.min(MAX_SPEED, BASE_SPEED + SPEED_INCREMENT * speedTime)
        this.markSnapshotDirty()
      }
    }
    if (this.invincible > 0) this.invincible = Math.max(0, this.invincible - delta)

    if (this.isJumping) {
      this.jumpTime += delta
      if (this.jumpTime >= JUMP_DURATION) {
        this.isJumping = false
        this.jumpTime = 0
        this.playerY = 0.5
      } else {
        this.playerY = 0.5 + JUMP_HEIGHT * Math.sin((this.jumpTime / JUMP_DURATION) * Math.PI)
      }
    } else if (this.isSliding) {
      this.slideTime += delta
      this.playerY = 0.25
      if (this.slideTime >= SLIDE_DURATION) {
        this.isSliding = false
        this.slideTime = 0
        this.playerY = 0.5
      }
    } else {
      this.playerY = 0.5
    }
  }

  private movePools(travel: number, delta: number) {
    for (let i = 0; i < this.obstacles.length; i++) {
      const obstacle = this.obstacles[i]
      if (!obstacle.active) continue
      obstacle.z -= travel
      if (obstacle.z <= DESPAWN_DISTANCE) obstacle.active = false
    }

    for (let i = 0; i < this.coins.length; i++) {
      const coin = this.coins[i]
      if (!coin.active) continue
      coin.z -= travel
      if (coin.z <= DESPAWN_DISTANCE) coin.active = false
    }

    for (let i = 0; i < this.powerUps.length; i++) {
      const powerUp = this.powerUps[i]
      if (!powerUp.active) continue
      powerUp.z -= travel
      if (powerUp.z <= DESPAWN_DISTANCE) powerUp.active = false
    }

    for (let i = 0; i < this.particleBursts.length; i++) {
      const particle = this.particleBursts[i]
      if (!particle.active) continue
      particle.time += delta
      if (particle.time >= 1) particle.active = false
    }
  }

  private spawnObjects() {
    const difficulty = Math.min(1, this.distance / 2000)

    const obstacleGap = Math.max(8, 18 - difficulty * 10)
    if (this.getFurthestZ(this.obstacles) < SPAWN_DISTANCE - obstacleGap) {
      const firstLane = getRandomLane()
      this.spawnObstacle(firstLane, SPAWN_DISTANCE + Math.random() * 5)
      if (Math.random() < difficulty * 0.5) {
        this.spawnObstacle(getSecondLane(firstLane), SPAWN_DISTANCE + Math.random() * 5)
      }
    }

    if (this.getFurthestZ(this.coins) < SPAWN_DISTANCE - 5) {
      const lane = getRandomLane()
      const count = 3 + Math.floor(Math.random() * 4)
      for (let i = 0; i < count; i++) {
        this.spawnCoin(lane, SPAWN_DISTANCE + i * 2.5)
      }
    }

    if (this.getFurthestZ(this.powerUps) < SPAWN_DISTANCE - 30 && Math.random() < 0.02) {
      const type = POWER_UP_TYPES[Math.floor(Math.random() * POWER_UP_TYPES.length)]
      this.spawnPowerUp(getRandomLane(), SPAWN_DISTANCE + 10, type)
    }
  }

  private getFurthestZ(pool: readonly { active: boolean; z: number }[]): number {
    let furthest = 0
    for (let i = 0; i < pool.length; i++) {
      const item = pool[i]
      if (item.active && item.z > furthest) furthest = item.z
    }
    return furthest
  }

  private spawnObstacle(lane: Lane, z: number) {
    const obstacle = this.findInactive(this.obstacles)
    if (!obstacle) return
    obstacle.active = true
    obstacle.lane = lane
    obstacle.z = z
    obstacle.y = 0
    obstacle.variant = OBSTACLE_VARIANTS[Math.floor(Math.random() * OBSTACLE_VARIANTS.length)]
  }

  private spawnCoin(lane: Lane, z: number) {
    const coin = this.findInactive(this.coins)
    if (!coin) return
    coin.active = true
    coin.lane = lane
    coin.z = z
    coin.y = 0
  }

  private spawnPowerUp(lane: Lane, z: number, type: PowerUpType) {
    const powerUp = this.findInactive(this.powerUps)
    if (!powerUp) return
    powerUp.active = true
    powerUp.lane = lane
    powerUp.z = z
    powerUp.y = 0
    powerUp.variant = type
  }

  private findInactive<T extends { active: boolean }>(pool: T[]): T | null {
    for (let i = 0; i < pool.length; i++) {
      if (!pool[i].active) return pool[i]
    }
    return null
  }

  private checkCollisions() {
    const birdX = LANE_POSITIONS[this.targetLane + 1]
    const birdY = this.playerY
    const birdHalfW = 0.3
    const birdHalfH = this.isSliding ? 0.15 : 0.35
    const birdHalfD = 0.3

    const birdBox: AABB = {
      minX: birdX - birdHalfW,
      maxX: birdX + birdHalfW,
      minY: birdY - birdHalfH,
      maxY: birdY + birdHalfH,
      minZ: BIRD_Z - birdHalfD,
      maxZ: BIRD_Z + birdHalfD,
    }

    for (let i = 0; i < this.obstacles.length; i++) {
      const obstacle = this.obstacles[i]
      if (!obstacle.active || Math.abs(obstacle.z - BIRD_Z) > 2) continue

      const obstacleBox = this.getObstacleBox(obstacle)
      if (intersects(birdBox, obstacleBox)) {
        obstacle.active = false
        this.hit()
        break
      }
    }

    const magnetActive = this.magnet > 0
    const magnetRadiusSq = MAGNET_RADIUS * MAGNET_RADIUS
    for (let i = 0; i < this.coins.length; i++) {
      const coin = this.coins[i]
      if (!coin.active || coin.z > BIRD_Z + 5 || coin.z < BIRD_Z - 2) continue

      const cx = LANE_POSITIONS[coin.lane + 1]
      const cy = coin.y + 0.8

      if (magnetActive) {
        const dx = cx - birdX
        const dy = cy - birdY
        const dz = coin.z - BIRD_Z
        if (dx * dx + dy * dy + dz * dz < magnetRadiusSq) {
          this.collectCoin(coin, cx, cy)
          continue
        }
      }

      const coinBox: AABB = {
        minX: cx - 0.25,
        maxX: cx + 0.25,
        minY: cy - 0.25,
        maxY: cy + 0.25,
        minZ: coin.z - 0.25,
        maxZ: coin.z + 0.25,
      }

      if (intersects(birdBox, coinBox)) {
        this.collectCoin(coin, cx, cy)
      }
    }

    for (let i = 0; i < this.powerUps.length; i++) {
      const powerUp = this.powerUps[i]
      if (!powerUp.active || Math.abs(powerUp.z - BIRD_Z) > 2) continue

      const px = LANE_POSITIONS[powerUp.lane + 1]
      const powerUpBox: AABB = {
        minX: px - 0.4,
        maxX: px + 0.4,
        minY: powerUp.y + 0.6,
        maxY: powerUp.y + 1.4,
        minZ: powerUp.z - 0.4,
        maxZ: powerUp.z + 0.4,
      }

      if (intersects(birdBox, powerUpBox)) {
        this.collectPowerUp(powerUp, px)
      }
    }
  }

  private getObstacleBox(obstacle: RuntimeObstacle): AABB {
    const x = LANE_POSITIONS[obstacle.lane + 1]
    let height = 0.5
    if (obstacle.variant === 'tallBush') height = 1.5
    else if (obstacle.variant === 'log') height = 0.4
    else if (obstacle.variant === 'rock') height = 0.6

    return {
      minX: x - 0.5,
      maxX: x + 0.5,
      minY: 0,
      maxY: height,
      minZ: obstacle.z - 0.5,
      maxZ: obstacle.z + 0.5,
    }
  }

  private collectCoin(coin: RuntimeCoin, x: number, y: number) {
    coin.active = false
    this.coinsCollected += 1
    this.addParticle(x, y, coin.z, 'coin')
    this.pushSound('coin')
    this.markSnapshotDirty()
  }

  private collectPowerUp(powerUp: RuntimePowerUp, x: number) {
    const type = powerUp.variant
    powerUp.active = false

    if (type === 'shield') this.shield = SHIELD_DURATION
    else if (type === 'magnet') this.magnet = MAGNET_DURATION
    else {
      this.boost = BOOST_DURATION
      this.speed *= BOOST_MULTIPLIER
    }

    this.addParticle(x, powerUp.y + 1, powerUp.z, type)
    this.pushSound('powerup')
    this.markSnapshotDirty()
  }

  private hit() {
    if (this.invincible > 0 || this.boost > 0) return

    if (this.shield > 0) {
      this.shield = 0
      this.markSnapshotDirty()
      return
    }

    this.lives -= 1
    this.pushSound('hit')

    if (this.lives <= 0) {
      this.lives = 0
      this.phase = 'gameover'
      this.highScore = Math.max(this.highScore, Math.floor(this.distance))
    } else {
      this.invincible = INVINCIBILITY_TIME
    }
    this.markSnapshotDirty()
  }

  private addParticle(x: number, y: number, z: number, type: ParticleType) {
    const particle = this.findInactive(this.particleBursts)
    if (!particle) return
    particle.active = true
    particle.x = x
    particle.y = y
    particle.z = z
    particle.type = type
    particle.time = 0
  }

  private pushSound(sound: SoundType) {
    this.events.push({ type: 'sound', sound })
  }

  private markSnapshotDirty() {
    this.snapshotDirty = true
  }
}

export const gameRuntime = new GameRuntime()
