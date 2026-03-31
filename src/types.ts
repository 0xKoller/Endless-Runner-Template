export interface WorldObject {
  id: string
  type: string
  lane: -1 | 0 | 1
  z: number
  y: number
  collected?: boolean
  variant?: string
}

export type Phase = 'menu' | 'running' | 'sky' | 'gameover'
export type Lane = -1 | 0 | 1
export type PowerUpType = 'shield' | 'magnet' | 'boost'
