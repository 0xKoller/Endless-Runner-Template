import { create } from 'zustand'
import { WorldObject, Phase, Lane, PowerUpType } from './types'
import {
  BASE_SPEED, MAX_SPEED, SPEED_INCREMENT, BOOST_MULTIPLIER,
  SHIELD_DURATION, MAGNET_DURATION, BOOST_DURATION,
  SKY_PHASE_INTERVAL, SKY_PHASE_DURATION, STARTING_LIVES,
  INVINCIBILITY_TIME, SPAWN_DISTANCE, DESPAWN_DISTANCE,
  LANE_POSITIONS,
} from './constants'
import { playSound } from './audio'

let objectId = 0
export const nextId = () => `obj_${objectId++}`

interface GameState {
  phase: Phase
  lane: Lane
  targetLane: Lane
  isJumping: boolean
  isSliding: boolean
  jumpTime: number
  slideTime: number
  playerY: number
  skyVerticalPos: number

  coins: number
  distance: number
  lives: number
  highScore: number

  speed: number
  shield: number
  magnet: number
  boost: number
  invincible: number

  skyTimer: number
  skyPhaseTimer: number
  skyTransition: number // 0=ground, 1=sky, in between=transitioning

  obstacles: WorldObject[]
  coinObjects: WorldObject[]
  powerUps: WorldObject[]
  cloudObstacles: WorldObject[]

  particles: { id: string; x: number; y: number; z: number; type: string; time: number }[]

  switchLane: (dir: -1 | 1) => void
  jump: () => void
  slide: () => void
  moveVertical: (dir: -1 | 1) => void
  collectCoin: (id: string) => void
  collectPowerUp: (id: string, type: PowerUpType) => void
  hit: () => void
  tick: (delta: number) => void
  spawnObstacle: (obj: WorldObject) => void
  spawnCoin: (obj: WorldObject) => void
  spawnPowerUp: (obj: WorldObject) => void
  spawnCloud: (obj: WorldObject) => void
  addParticle: (p: { x: number; y: number; z: number; type: string }) => void
  startGame: () => void
  reset: () => void
}

const initialState = {
  phase: 'menu' as Phase,
  lane: 0 as Lane,
  targetLane: 0 as Lane,
  isJumping: false,
  isSliding: false,
  jumpTime: 0,
  slideTime: 0,
  playerY: 0.5,
  skyVerticalPos: 0,
  coins: 0,
  distance: 0,
  lives: STARTING_LIVES,
  highScore: 0,
  speed: BASE_SPEED,
  shield: 0,
  magnet: 0,
  boost: 0,
  invincible: 0,
  skyTimer: 0,
  skyPhaseTimer: 0,
  skyTransition: 0,
  obstacles: [] as WorldObject[],
  coinObjects: [] as WorldObject[],
  powerUps: [] as WorldObject[],
  cloudObstacles: [] as WorldObject[],
  particles: [] as GameState['particles'],
}

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  switchLane: (dir) => {
    const state = get()
    if (state.phase !== 'running' && state.phase !== 'sky') return
    const newLane = Math.max(-1, Math.min(1, state.targetLane + dir)) as Lane
    set({ targetLane: newLane })
  },

  jump: () => {
    const state = get()
    if (state.phase === 'sky') {
      state.moveVertical(1)
      return
    }
    if (state.phase !== 'running' || state.isJumping || state.isSliding) return
    set({ isJumping: true, jumpTime: 0 })
    playSound('jump')
  },

  slide: () => {
    const state = get()
    if (state.phase === 'sky') {
      state.moveVertical(-1)
      return
    }
    if (state.phase !== 'running' || state.isJumping || state.isSliding) return
    set({ isSliding: true, slideTime: 0 })
    playSound('slide')
  },

  moveVertical: (dir) => {
    const state = get()
    if (state.phase !== 'sky') return
    const newY = Math.max(-3, Math.min(3, state.skyVerticalPos + dir * 1.5))
    set({ skyVerticalPos: newY })
  },

  collectCoin: (id) => {
    set((state) => ({
      coins: state.coins + 1,
      coinObjects: state.coinObjects.map((c) =>
        c.id === id ? { ...c, collected: true } : c
      ),
    }))
    playSound('coin')
  },

  collectPowerUp: (id, type) => {
    const updates: Partial<GameState> = {
      powerUps: get().powerUps.filter((p) => p.id !== id),
    }
    if (type === 'shield') updates.shield = SHIELD_DURATION
    if (type === 'magnet') updates.magnet = MAGNET_DURATION
    if (type === 'boost') {
      updates.boost = BOOST_DURATION
      updates.speed = get().speed * BOOST_MULTIPLIER
    }
    set(updates)
    playSound('powerup')
  },

  hit: () => {
    const state = get()
    if (state.invincible > 0 || state.boost > 0) return
    if (state.shield > 0) {
      set({ invincible: INVINCIBILITY_TIME })
      playSound('hit')
      return
    }
    const newLives = state.lives - 1
    if (newLives <= 0) {
      const hs = Math.max(state.highScore, Math.floor(state.distance))
      set({ lives: 0, phase: 'gameover', highScore: hs })
      playSound('hit')
    } else {
      set({ lives: newLives, invincible: INVINCIBILITY_TIME })
      playSound('hit')
    }
  },

  tick: (delta) => {
    const state = get()
    if (state.phase !== 'running' && state.phase !== 'sky') return

    const clampedDelta = Math.min(delta, 0.05) // cap at 50ms
    const currentSpeed = state.speed
    const updates: Partial<GameState> = {}

    // Distance & speed
    updates.distance = state.distance + currentSpeed * clampedDelta
    if (state.boost <= 0) {
      updates.speed = Math.min(MAX_SPEED, state.speed + SPEED_INCREMENT * clampedDelta)
    }

    // Power-up timers
    if (state.shield > 0) updates.shield = Math.max(0, state.shield - clampedDelta)
    if (state.magnet > 0) updates.magnet = Math.max(0, state.magnet - clampedDelta)
    if (state.boost > 0) {
      updates.boost = Math.max(0, state.boost - clampedDelta)
      if (updates.boost === 0) {
        updates.speed = Math.min(MAX_SPEED, BASE_SPEED + SPEED_INCREMENT * state.distance / currentSpeed)
      }
    }
    if (state.invincible > 0) updates.invincible = Math.max(0, state.invincible - clampedDelta)

    // Jump
    if (state.isJumping) {
      updates.jumpTime = state.jumpTime + clampedDelta
    }

    // Slide
    if (state.isSliding) {
      updates.slideTime = state.slideTime + clampedDelta
    }

    // Sky phase timer
    if (state.phase === 'running') {
      updates.skyTimer = state.skyTimer + clampedDelta
      if (updates.skyTimer >= SKY_PHASE_INTERVAL) {
        updates.phase = 'sky'
        updates.skyTimer = 0
        updates.skyPhaseTimer = SKY_PHASE_DURATION
        updates.skyVerticalPos = 0
        playSound('skyTransition')
      }
    } else if (state.phase === 'sky') {
      updates.skyPhaseTimer = state.skyPhaseTimer - clampedDelta
      // Transition progress
      updates.skyTransition = Math.min(1, state.skyTransition + clampedDelta / 2)
      if (updates.skyPhaseTimer <= 0) {
        updates.phase = 'running'
        updates.skyPhaseTimer = 0
        playSound('skyTransition')
      }
    }

    // Sky transition back to ground
    if (state.phase === 'running' && state.skyTransition > 0) {
      updates.skyTransition = Math.max(0, state.skyTransition - clampedDelta / 2)
    }

    // Move obstacles toward player
    updates.obstacles = state.obstacles
      .map((o) => ({ ...o, z: o.z - currentSpeed * clampedDelta }))
      .filter((o) => o.z > DESPAWN_DISTANCE)

    updates.coinObjects = state.coinObjects
      .map((c) => ({ ...c, z: c.z - currentSpeed * clampedDelta }))
      .filter((c) => c.z > DESPAWN_DISTANCE && !c.collected)

    updates.powerUps = state.powerUps
      .map((p) => ({ ...p, z: p.z - currentSpeed * clampedDelta }))
      .filter((p) => p.z > DESPAWN_DISTANCE)

    updates.cloudObstacles = state.cloudObstacles
      .map((c) => ({ ...c, z: c.z - currentSpeed * clampedDelta }))
      .filter((c) => c.z > DESPAWN_DISTANCE)

    // Decay particles
    updates.particles = state.particles
      .map((p) => ({ ...p, time: p.time + clampedDelta }))
      .filter((p) => p.time < 1)

    set(updates)
  },

  spawnObstacle: (obj) => set((s) => ({ obstacles: [...s.obstacles, obj] })),
  spawnCoin: (obj) => set((s) => ({ coinObjects: [...s.coinObjects, obj] })),
  spawnPowerUp: (obj) => set((s) => ({ powerUps: [...s.powerUps, obj] })),
  spawnCloud: (obj) => set((s) => ({ cloudObstacles: [...s.cloudObstacles, obj] })),

  addParticle: (p) =>
    set((s) => ({
      particles: [...s.particles, { ...p, id: nextId(), time: 0 }],
    })),

  startGame: () => {
    objectId = 0
    set({
      ...initialState,
      phase: 'running',
      highScore: get().highScore,
    })
  },

  reset: () => {
    objectId = 0
    set({ ...initialState, highScore: get().highScore })
  },
}))
