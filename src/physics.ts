import {
  Ball,
  Paddle,
  FIELD_HEIGHT,
  FIELD_WIDTH,
  PADDLE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_LEFT_X,
  PADDLE_RIGHT_X,
  PADDLE_MIN_Y,
  PADDLE_MAX_Y,
  BALL_RADIUS,
  SERVE_SPEED,
  SPEED_MULTIPLIER,
  SPEED_CAP,
  OBSTACLE_A_X,
  OBSTACLE_A_Y,
  OBSTACLE_B_X,
  OBSTACLE_B_Y,
  OBSTACLE_HW,
  OBSTACLE_HH,
  SPIN_MAX,
  PHYSICS_TIMESTEP,
} from './types'
import { SeededRandom } from './utils'

export class Physics {
  private seededRng: SeededRandom
  private ballTrail: Array<{ x: number; y: number }> = []

  constructor(seed?: number) {
    this.seededRng = new SeededRandom(seed)
  }

  setSeed(seed: number) {
    this.seededRng = new SeededRandom(seed)
  }

  private getRandom() {
    return this.seededRng.next()
  }

  step(
    ball: Ball,
    leftPaddle: Paddle,
    rightPaddle: Paddle,
  ) {
    // Apply spin acceleration
    if (ball.spin !== 0) {
      const speed = Math.hypot(ball.vx, ball.vy)
      if (speed > 0.1) {
        const angle = Math.atan2(ball.vy, ball.vx)
        const perpAngle = angle + Math.PI / 2
        const accel = ball.spin * PHYSICS_TIMESTEP
        ball.vx += Math.cos(perpAngle) * accel
        ball.vy += Math.sin(perpAngle) * accel
      }
    }

    // Decay spin exponentially
    ball.spin *= Math.pow(0.5, PHYSICS_TIMESTEP / 0.8)

    // Advance position
    ball.x += ball.vx * PHYSICS_TIMESTEP
    ball.y += ball.vy * PHYSICS_TIMESTEP

    // Update ball speed
    ball.speed = Math.hypot(ball.vx, ball.vy)

    // Record trail point
    this.ballTrail.push({ x: ball.x, y: ball.y })
    const trailMaxLength = Math.round(0.125 * 120) // ~0.125s of trail
    if (this.ballTrail.length > trailMaxLength) {
      this.ballTrail.shift()
    }

    // Resolve collisions
    this.resolveWalls(ball)
    this.resolveObstacles(ball)
    this.resolvePaddles(ball, leftPaddle, rightPaddle)
  }

  private resolveWalls(ball: Ball) {
    if (ball.y - BALL_RADIUS < 0) {
      ball.y = BALL_RADIUS
      ball.vy = -ball.vy
    } else if (ball.y + BALL_RADIUS > FIELD_HEIGHT) {
      ball.y = FIELD_HEIGHT - BALL_RADIUS
      ball.vy = -ball.vy
    }
  }

  private resolveObstacles(ball: Ball) {
    for (const obstacle of [
      { cx: OBSTACLE_A_X, cy: OBSTACLE_A_Y },
      { cx: OBSTACLE_B_X, cy: OBSTACLE_B_Y },
    ]) {
      this.resolveObstacle(ball, obstacle.cx, obstacle.cy)
    }
  }

  private resolveObstacle(ball: Ball, cx: number, cy: number) {
    // Closest point on AABB to circle center
    const closestX = Math.max(cx - OBSTACLE_HW, Math.min(ball.x, cx + OBSTACLE_HW))
    const closestY = Math.max(cy - OBSTACLE_HH, Math.min(ball.y, cy + OBSTACLE_HH))

    const dx = ball.x - closestX
    const dy = ball.y - closestY
    const dist = Math.hypot(dx, dy)

    if (dist < BALL_RADIUS) {
      // Collision detected
      if (dist < 0.01) {
        // Ball center nearly at closest point - push away from center
        ball.x = cx + (Math.sign(ball.x - cx) || 1) * (OBSTACLE_HW + BALL_RADIUS)
        ball.vy = -ball.vy
      } else {
        // Determine which face was hit based on closest point
        const absOverlapX = OBSTACLE_HW + BALL_RADIUS - Math.abs(ball.x - cx)
        const absOverlapY = OBSTACLE_HH + BALL_RADIUS - Math.abs(ball.y - cy)

        if (absOverlapX < absOverlapY) {
          // Hit left or right face
          ball.vx = -ball.vx
          if (ball.x > cx) {
            ball.x = cx + OBSTACLE_HW + BALL_RADIUS
          } else {
            ball.x = cx - OBSTACLE_HW - BALL_RADIUS
          }
        } else {
          // Hit top or bottom face
          ball.vy = -ball.vy
          if (ball.y > cy) {
            ball.y = cy + OBSTACLE_HH + BALL_RADIUS
          } else {
            ball.y = cy - OBSTACLE_HH - BALL_RADIUS
          }
        }
      }
    }
  }

  private resolvePaddles(ball: Ball, leftPaddle: Paddle, rightPaddle: Paddle) {
    if (this.resolvePaddle(ball, leftPaddle, PADDLE_LEFT_X, false)) {
      // Left paddle hit
      return
    }
    if (this.resolvePaddle(ball, rightPaddle, PADDLE_RIGHT_X, true)) {
      // Right paddle hit
      return
    }
  }

  private resolvePaddle(ball: Ball, paddle: Paddle, paddleX: number, isRight: boolean): boolean {
    const paddleLeft = paddleX
    const paddleRight = paddleX + PADDLE_WIDTH
    const paddleTop = paddle.cy - PADDLE_HEIGHT / 2
    const paddleBottom = paddle.cy + PADDLE_HEIGHT / 2

    // Check AABB collision with ball
    const closestX = Math.max(paddleLeft, Math.min(ball.x, paddleRight))
    const closestY = Math.max(paddleTop, Math.min(ball.y, paddleBottom))

    const dx = ball.x - closestX
    const dy = ball.y - closestY
    const dist = Math.hypot(dx, dy)

    if (dist >= BALL_RADIUS) {
      return false
    }

    // Paddle hit
    const offset = (ball.y - paddle.cy) / (PADDLE_HEIGHT / 2)
    const offsetClamped = Math.max(-1, Math.min(1, offset))
    const theta = (offsetClamped * 55 * Math.PI) / 180 // 55 degrees

    let speed = Math.min(ball.speed * SPEED_MULTIPLIER, SPEED_CAP)

    const dirSign = isRight ? -1 : 1
    ball.vx = dirSign * speed * Math.cos(theta)
    ball.vy = speed * Math.sin(theta)

    // Add spin from paddle velocity
    ball.spin = Math.max(-SPIN_MAX, Math.min(SPIN_MAX, ball.spin + paddle.vy * 0.85))

    // Push ball out
    if (isRight) {
      ball.x = paddleLeft - BALL_RADIUS
    } else {
      ball.x = paddleRight + BALL_RADIUS
    }

    return true
  }

  spawnBall(): Ball {
    return {
      x: FIELD_WIDTH / 2,
      y: FIELD_HEIGHT / 2,
      vx: 0,
      vy: 0,
      spin: 0,
      speed: 0,
      held: true,
    }
  }

  serveBall(ball: Ball, towardRight: boolean) {
    const angle = (this.getRandom() - 0.5) * (60 * Math.PI / 180)
    const dirSign = towardRight ? 1 : -1
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    ball.vx = dirSign * SERVE_SPEED * cos
    ball.vy = SERVE_SPEED * sin
    ball.spin = 0
    ball.speed = SERVE_SPEED
    ball.held = false
    this.ballTrail = []
  }

  getBallTrail() {
    return this.ballTrail
  }

  clearTrail() {
    this.ballTrail = []
  }
}
