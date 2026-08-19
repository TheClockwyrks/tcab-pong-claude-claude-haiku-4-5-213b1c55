import { Ball, Paddle, FIELD_HEIGHT, AI_SPEED, AI_DEADZONE, AI_REACTION_DELAY } from './types'
import { clamp } from './utils'

export class AI {
  private reactionDelay: number = 0
  private targetY: number = FIELD_HEIGHT / 2

  step(ball: Ball, paddle: Paddle) {
    // Count down reaction delay
    if (this.reactionDelay > 0) {
      this.reactionDelay--
    }

    // Determine if ball is moving toward AI (right side)
    const movingTowardAI = ball.vx > 0

    if (movingTowardAI) {
      // If no delay active, set new reaction delay
      if (this.reactionDelay === 0) {
        this.reactionDelay = AI_REACTION_DELAY
        this.targetY = ball.y
      }

      // Move toward target
      const dy = this.targetY - paddle.cy
      if (Math.abs(dy) > AI_DEADZONE) {
        paddle.vy = Math.sign(dy) * AI_SPEED
      } else {
        paddle.vy = 0
      }
    } else {
      // Ball moving away - ease back to center
      const centerY = FIELD_HEIGHT / 2
      const dy = centerY - paddle.cy
      const easeSpeed = AI_SPEED * 0.5 // Slower return
      if (Math.abs(dy) > 1) {
        paddle.vy = Math.sign(dy) * Math.min(easeSpeed, Math.abs(dy))
      } else {
        paddle.vy = 0
      }
    }
  }

  reset() {
    this.reactionDelay = 0
    this.targetY = FIELD_HEIGHT / 2
  }
}
