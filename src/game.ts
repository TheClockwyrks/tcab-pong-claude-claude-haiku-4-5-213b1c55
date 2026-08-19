import {
  GameState,
  Snapshot,
  Screen,
  Mode,
  Ball,
  Paddle,
  FIELD_HEIGHT,
  PADDLE_MIN_Y,
  PADDLE_MAX_Y,
} from './types'
import { Physics } from './physics'
import { AI } from './ai'
import { clamp } from './utils'

export class Game {
  private state: GameState
  public physics: Physics // Public for renderer access
  private ai: AI
  private countdownTime: number = 0
  private countdownDuration: number = 120 // 1 second at 120 Hz
  private autoStep: boolean = true
  private aiControlled: boolean = false
  private serveTowardRight: boolean = false
  private menuSelection: number = 0

  constructor() {
    this.physics = new Physics()
    this.ai = new AI()
    this.state = this.createInitialState()
  }

  private createInitialState(): GameState {
    return {
      screen: 'title',
      mode: 'solo',
      score: { p1: 0, p2: 0 },
      winner: null,
      muted: false,
      paddles: {
        left: { cy: FIELD_HEIGHT / 2, vy: 0 },
        right: { cy: FIELD_HEIGHT / 2, vy: 0 },
      },
      ball: this.physics.spawnBall(),
      simTime: 0,
    }
  }

  reset(seed?: number) {
    if (seed !== undefined) {
      this.physics.setSeed(seed)
    }
    this.state = this.createInitialState()
    this.countdownTime = 0
    this.autoStep = false
    this.aiControlled = false
    this.ai.reset()
  }

  snapshot(): Snapshot {
    return {
      version: 1,
      screen: this.state.screen,
      mode: this.state.mode,
      score: { ...this.state.score },
      winner: this.state.winner,
      muted: this.state.muted,
      paddles: {
        left: { ...this.state.paddles.left },
        right: { ...this.state.paddles.right },
      },
      ball: { ...this.state.ball },
      simTime: this.state.simTime,
    }
  }

  step(ticks: number = 1) {
    if (typeof ticks !== 'number' || ticks < 0 || !Number.isInteger(ticks)) {
      throw new Error('ticks must be a non-negative integer')
    }

    this.autoStep = false

    for (let i = 0; i < ticks; i++) {
      this.stepOnce()
    }
  }

  private stepOnce() {
    if (this.state.screen === 'countdown') {
      this.countdownTime--
      if (this.countdownTime <= 0) {
        this.physics.serveBall(this.state.ball, this.serveTowardRight)
        this.state.screen = 'playing'
      }
    } else if (this.state.screen === 'playing') {
      // Clamp paddles
      this.state.paddles.left.cy = clamp(
        this.state.paddles.left.cy,
        PADDLE_MIN_Y,
        PADDLE_MAX_Y,
      )
      this.state.paddles.right.cy = clamp(
        this.state.paddles.right.cy,
        PADDLE_MIN_Y,
        PADDLE_MAX_Y,
      )

      // Run AI if enabled
      if (this.state.mode === 'solo' && this.aiControlled) {
        this.ai.step(this.state.ball, this.state.paddles.right)
      }

      // Physics step
      this.physics.step(this.state.ball, this.state.paddles.left, this.state.paddles.right)

      // Check for goal
      if (this.state.ball.x < 0) {
        // Player 2 scores
        this.state.score.p2++
        this.checkWinCondition()
      } else if (this.state.ball.x > 1280) {
        // Player 1 scores
        this.state.score.p1++
        this.checkWinCondition()
      }
    }

    this.state.simTime += 1 / 120
  }

  private checkWinCondition() {
    const { p1, p2 } = this.state.score
    const minPoints = 11
    const minLead = 2

    if (p1 >= minPoints && p1 - p2 >= minLead) {
      this.state.screen = 'matchover'
      this.state.winner = 'left'
    } else if (p2 >= minPoints && p2 - p1 >= minLead) {
      this.state.screen = 'matchover'
      this.state.winner = 'right'
    } else {
      // Start countdown for next serve
      this.beginServe()
    }
  }

  setAutoStep(enabled: boolean) {
    this.autoStep = enabled
  }

  isAutoStep(): boolean {
    return this.autoStep
  }

  // Control operations
  startMatch(mode: Mode) {
    this.state.mode = mode
    this.state.screen = 'countdown'
    this.state.score = { p1: 0, p2: 0 }
    this.state.winner = null
    this.state.ball = this.physics.spawnBall()
    this.state.paddles.left = { cy: FIELD_HEIGHT / 2, vy: 0 }
    this.state.paddles.right = { cy: FIELD_HEIGHT / 2, vy: 0 }
    this.countdownTime = this.countdownDuration
    this.serveTowardRight = true // First serve toward right (player 2)
    this.aiControlled = mode === 'solo'
    this.ai.reset()
    this.autoStep = false
  }

  private beginServe() {
    this.state.screen = 'countdown'
    this.state.ball = this.physics.spawnBall()
    this.countdownTime = this.countdownDuration
    // Serve toward player who was just scored on
    this.serveTowardRight = this.state.score.p1 > this.state.score.p2
    this.physics.clearTrail()
  }

  serve() {
    if (this.state.screen === 'countdown') {
      this.countdownTime = 1
      this.stepOnce()
    }
  }

  setScore(p1: number, p2: number) {
    this.state.score = { p1, p2 }
  }

  setPaddle(side: 'left' | 'right', cy?: number, vy?: number) {
    const paddle = this.state.paddles[side]
    if (cy !== undefined) {
      paddle.cy = clamp(cy, PADDLE_MIN_Y, PADDLE_MAX_Y)
    }
    if (vy !== undefined) {
      paddle.vy = vy
    }
  }

  setBall(state: Partial<Ball>) {
    Object.assign(this.state.ball, state)
  }

  setAiControl(enabled: boolean) {
    this.aiControlled = enabled
  }

  toggleMute() {
    this.state.muted = !this.state.muted
  }

  setMute(muted: boolean) {
    this.state.muted = muted
  }

  // Screen transitions
  goToTitle() {
    this.state.screen = 'title'
  }

  goToHowTo() {
    this.state.screen = 'howto'
  }

  goToPaused() {
    if (this.state.screen === 'playing' || this.state.screen === 'countdown') {
      this.state.screen = 'paused'
    }
  }

  resumeFromPause() {
    if (this.state.screen === 'paused') {
      this.state.screen = this.countdownTime > 0 ? 'countdown' : 'playing'
    }
  }

  getState(): GameState {
    return this.state
  }

  updatePaddleMovement(leftVy: number, rightVy: number) {
    const speed = 720 // paddle speed px/s
    const dt = 1 / 120

    if (leftVy !== 0) {
      this.state.paddles.left.cy += leftVy * speed * dt
    }
    if (rightVy !== 0) {
      this.state.paddles.right.cy += rightVy * speed * dt
    }
  }

  getCountdownTime(): number {
    return this.countdownTime
  }

  getMenuSelection(): number {
    return this.menuSelection
  }

  setMenuSelection(index: number) {
    this.menuSelection = Math.max(0, Math.min(index, 2))
  }
}
