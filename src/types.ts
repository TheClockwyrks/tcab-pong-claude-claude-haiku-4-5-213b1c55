export type Screen = 'title' | 'howto' | 'countdown' | 'playing' | 'paused' | 'matchover'
export type Mode = 'solo' | 'versus'
export type Side = 'left' | 'right'
export type Winner = 'left' | 'right' | null

export interface Vec2 {
  x: number
  y: number
}

export interface Paddle {
  cy: number // center y
  vy: number // vertical velocity
}

export interface Ball {
  x: number
  y: number
  vx: number
  vy: number
  spin: number // lateral acceleration
  speed?: number // magnitude of velocity
  held?: boolean // pre-serve hold
}

export interface Score {
  p1: number
  p2: number
}

export interface GameState {
  screen: Screen
  mode: Mode
  score: Score
  winner: Winner
  muted: boolean
  paddles: {
    left: Paddle
    right: Paddle
  }
  ball: Ball
  simTime: number // accumulated simulation time in seconds
}

export interface Snapshot {
  version: number
  screen: Screen
  mode: Mode
  score: Score
  winner: Winner
  muted: boolean
  paddles: {
    left: Paddle
    right: Paddle
  }
  ball: Ball
  simTime: number
}

export interface PaddleState {
  cy?: number
  vy?: number
}

export interface BallState {
  x?: number
  y?: number
  vx?: number
  vy?: number
  spin?: number
}

export interface InputState {
  up: boolean
  down: boolean
  p1Up: boolean
  p1Down: boolean
  p2Up: boolean
  p2Down: boolean
}

export interface PhysicsObject {
  x: number
  y: number
  vx: number
  vy: number
}

// Constants for field geometry
export const FIELD_WIDTH = 1280
export const FIELD_HEIGHT = 720
export const PADDLE_LEFT_X = 48
export const PADDLE_RIGHT_X = 1216
export const PADDLE_WIDTH = 16
export const PADDLE_HEIGHT = 110
export const PADDLE_MIN_Y = 55
export const PADDLE_MAX_Y = 665
export const BALL_RADIUS = 11
export const SERVE_SPEED = 520
export const SPEED_MULTIPLIER = 1.04
export const SPEED_CAP = 980
export const OBSTACLE_A_X = 490
export const OBSTACLE_A_Y = 220
export const OBSTACLE_B_X = 790
export const OBSTACLE_B_Y = 500
export const OBSTACLE_WIDTH = 20
export const OBSTACLE_HEIGHT = 140
export const OBSTACLE_HW = 10
export const OBSTACLE_HH = 70
export const CENTER_NET_X = 640
export const SPIN_MAX = 900
export const SPIN_DECAY = 0.5 / 0.8 // half life 0.8s
export const AI_SPEED = 560
export const AI_DEADZONE = 10
export const AI_REACTION_DELAY = 0.12 * 120 // in ticks
export const PHYSICS_TIMESTEP = 1 / 120
export const PHYSICS_HZ = 120
