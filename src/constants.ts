export const LANE_WIDTH = 2.5
export const LANE_POSITIONS = [LANE_WIDTH, 0, -LANE_WIDTH] as const

export const BASE_SPEED = 12
export const MAX_SPEED = 30
export const SPEED_INCREMENT = 0.15 // per second
export const BOOST_MULTIPLIER = 2

export const JUMP_HEIGHT = 2.5
export const JUMP_DURATION = 0.6
export const SLIDE_DURATION = 0.5

export const SKY_PHASE_INTERVAL = 50 // seconds before sky phase
export const SKY_PHASE_DURATION = 15 // seconds in sky
export const SKY_TRANSITION_TIME = 2 // seconds for transition animation

export const SHIELD_DURATION = 10
export const MAGNET_DURATION = 8
export const BOOST_DURATION = 5
export const MAGNET_RADIUS = 5

export const INVINCIBILITY_TIME = 2 // seconds after being hit
export const STARTING_LIVES = 3

export const ROAD_SEGMENT_LENGTH = 20
export const ROAD_SEGMENTS = 8
export const SPAWN_DISTANCE = 80
export const DESPAWN_DISTANCE = -15

export const BIRD_Z = 0 // bird stays at z=0, world scrolls

export const COLORS = {
  skyTop: '#4A90D9',
  skyHorizon: '#87CEEB',
  sunGlow: '#FFD700',
  road: '#8B6914',
  roadLine: '#A67C2E',
  grass: '#7CFC00',
  birdBody: '#FF6B35',
  birdBeak: '#FFD700',
  birdEye: '#FFFFFF',
  birdPupil: '#1a1a1a',
  birdWing: '#E8551E',
  mountainFar: '#6B7B8D',
  mountainMid: '#5A6A7A',
  mountainNear: '#4A5568',
  treeTrunk: '#8B4513',
  treeCanopy: '#228B22',
  coin: '#FFD700',
  coinGlow: '#FFF8DC',
  shield: '#00BFFF',
  magnet: '#FF00FF',
  boost: '#FF4500',
  flowers: ['#FF69B4', '#FFD700', '#FF6347', '#DDA0DD', '#87CEEB'],
  fog: '#B0D4F1',
  cloud: '#FFFFFF',
  cloudShadow: '#D0D8E0',
} as const

export const SKY_VERTICAL_RANGE = 4 // how far up/down in sky phase
