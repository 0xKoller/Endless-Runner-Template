import { create } from 'zustand'
import { gameRuntime, RuntimeSnapshot } from './runtime/GameRuntime'
import { Phase } from './types'

interface GameState extends RuntimeSnapshot {
  startGame: () => void
  reset: () => void
  switchLane: (dir: -1 | 1) => void
  jump: () => void
  slide: () => void
  applyRuntimeSnapshot: (snapshot: RuntimeSnapshot) => void
}

const initialSnapshot = gameRuntime.getSnapshot()

export const useGameStore = create<GameState>((set, get) => ({
  ...initialSnapshot,
  phase: 'menu' as Phase,

  startGame: () => {
    gameRuntime.start(get().highScore)
    set(gameRuntime.getSnapshot())
  },

  reset: () => {
    gameRuntime.reset(get().highScore)
    set(gameRuntime.getSnapshot())
  },

  switchLane: (dir) => {
    gameRuntime.switchLane(dir)
  },

  jump: () => {
    gameRuntime.jump()
  },

  slide: () => {
    gameRuntime.slide()
  },

  applyRuntimeSnapshot: (snapshot) => {
    set(snapshot)
  },
}))
