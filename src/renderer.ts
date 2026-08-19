import { GameState, FIELD_WIDTH, FIELD_HEIGHT, CENTER_NET_X, PADDLE_HEIGHT, BALL_RADIUS, OBSTACLE_WIDTH, OBSTACLE_HEIGHT, OBSTACLE_A_X, OBSTACLE_A_Y, OBSTACLE_B_X, OBSTACLE_B_Y } from './types'
import { Physics } from './physics'

const COLORS = {
  bg: '#0b0e14',
  p1Paddle: '#3ae7c4',
  p2Paddle: '#ff5c8a',
  ball: '#f2f5f7',
  obstacles: '#ffb454',
  net: '#243044',
  textPrimary: '#e6edf3',
  textSecondary: '#8a94a6',
}

export class Renderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private scale: number = 1
  private offsetX: number = 0
  private offsetY: number = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('Failed to get 2D context')
    this.ctx = ctx

    window.addEventListener('resize', () => this.updateSize())
    this.updateSize()
  }

  private updateSize() {
    const w = window.innerWidth
    const h = window.innerHeight
    const scaleX = w / FIELD_WIDTH
    const scaleY = h / FIELD_HEIGHT
    this.scale = Math.min(scaleX, scaleY)

    const scaledW = FIELD_WIDTH * this.scale
    const scaledH = FIELD_HEIGHT * this.scale
    this.offsetX = (w - scaledW) / 2
    this.offsetY = (h - scaledH) / 2

    this.canvas.width = w
    this.canvas.height = h
  }

  private toScreenX(x: number): number {
    return this.offsetX + x * this.scale
  }

  private toScreenY(y: number): number {
    return this.offsetY + y * this.scale
  }

  render(state: GameState, physics: Physics, menuSelection: number = 0) {
    this.ctx.fillStyle = COLORS.bg
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    this.ctx.save()
    this.ctx.translate(this.offsetX, this.offsetY)
    this.ctx.scale(this.scale, this.scale)

    // Draw field
    this.drawField()
    this.drawObstacles()
    this.drawNet()
    this.drawPaddles(state)
    this.drawBallTrail(physics)
    this.drawBall(state)
    this.drawScores(state)

    if (state.screen === 'title') {
      this.drawTitle(menuSelection)
    } else if (state.screen === 'howto') {
      this.drawHowTo()
    } else if (state.screen === 'playing' || state.screen === 'countdown' || state.screen === 'paused') {
      this.drawModeLabel(state)
      if (state.screen === 'countdown') {
        this.drawCountdown(state)
      }
      if (state.screen === 'paused') {
        this.drawPauseMenu(menuSelection)
      }
    } else if (state.screen === 'matchover') {
      this.drawMatchOver(state, menuSelection)
    }

    this.ctx.restore()
  }

  private drawField() {
    this.ctx.fillStyle = COLORS.bg
    this.ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT)
  }

  private drawNet() {
    this.ctx.strokeStyle = COLORS.net
    this.ctx.setLineDash([10, 10])
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(CENTER_NET_X, 0)
    this.ctx.lineTo(CENTER_NET_X, FIELD_HEIGHT)
    this.ctx.stroke()
    this.ctx.setLineDash([])
  }

  private drawPaddles(state: GameState) {
    const { left, right } = state.paddles

    // Left paddle (player 1)
    this.drawPaddle(48, left.cy, COLORS.p1Paddle)

    // Right paddle (player 2/AI)
    this.drawPaddle(FIELD_WIDTH - 48 - 16, right.cy, COLORS.p2Paddle)
  }

  private drawPaddle(x: number, cy: number, color: string) {
    const y = cy - PADDLE_HEIGHT / 2
    const width = 16
    const height = PADDLE_HEIGHT
    const radius = 8

    // Glow
    this.ctx.shadowColor = color
    this.ctx.shadowBlur = 20
    this.ctx.fillStyle = color
    this.ctx.globalAlpha = 0.3
    this.roundRect(x - 10, y - 10, width + 20, height + 20, radius + 10)
    this.ctx.fill()
    this.ctx.globalAlpha = 1

    // Main paddle
    this.ctx.shadowColor = color
    this.ctx.shadowBlur = 15
    this.ctx.fillStyle = color
    this.roundRect(x, y, width, height, radius)
    this.ctx.fill()
    this.ctx.shadowBlur = 0
  }

  private drawBallTrail(physics: Physics) {
    const trail = physics.getBallTrail()
    if (trail.length < 2) return

    for (let i = 0; i < trail.length - 1; i++) {
      const alpha = (i / trail.length) * 0.6
      const x1 = trail[i].x
      const y1 = trail[i].y
      const x2 = trail[i + 1].x
      const y2 = trail[i + 1].y

      const dist = Math.hypot(x2 - x1, y2 - y1)
      const width = Math.max(2, 12 * (1 - i / trail.length))

      this.ctx.strokeStyle = COLORS.ball
      this.ctx.globalAlpha = alpha
      this.ctx.lineWidth = width
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'
      this.ctx.beginPath()
      this.ctx.moveTo(x1, y1)
      this.ctx.lineTo(x2, y2)
      this.ctx.stroke()
    }
    this.ctx.globalAlpha = 1
  }

  private drawBall(state: GameState) {
    const { x, y } = state.ball

    // Glow
    this.ctx.shadowColor = COLORS.ball
    this.ctx.shadowBlur = 25
    this.ctx.fillStyle = COLORS.ball
    this.ctx.globalAlpha = 0.2
    this.ctx.beginPath()
    this.ctx.arc(x, y, BALL_RADIUS + 8, 0, Math.PI * 2)
    this.ctx.fill()
    this.ctx.globalAlpha = 1

    // Main ball
    this.ctx.fillStyle = COLORS.ball
    this.ctx.beginPath()
    this.ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2)
    this.ctx.fill()
    this.ctx.shadowBlur = 0
  }

  private drawObstacles() {
    const obstacles = [
      { x: OBSTACLE_A_X, y: OBSTACLE_A_Y },
      { x: OBSTACLE_B_X, y: OBSTACLE_B_Y },
    ]

    for (const obs of obstacles) {
      const x = obs.x - OBSTACLE_WIDTH / 2
      const y = obs.y - OBSTACLE_HEIGHT / 2
      const radius = 10

      // Glow
      this.ctx.shadowColor = COLORS.obstacles
      this.ctx.shadowBlur = 20
      this.ctx.fillStyle = COLORS.obstacles
      this.ctx.globalAlpha = 0.3
      this.roundRect(x - 8, y - 8, OBSTACLE_WIDTH + 16, OBSTACLE_HEIGHT + 16, radius + 8)
      this.ctx.fill()
      this.ctx.globalAlpha = 1

      // Main obstacle
      this.ctx.fillStyle = COLORS.obstacles
      this.roundRect(x, y, OBSTACLE_WIDTH, OBSTACLE_HEIGHT, radius)
      this.ctx.fill()
    }
    this.ctx.shadowBlur = 0
  }

  private drawScores(state: GameState) {
    const fontSize = 76
    const fontFamily = 'ui-monospace, monospace'

    this.ctx.font = `bold ${fontSize}px ${fontFamily}`
    this.ctx.fillStyle = COLORS.textPrimary
    this.ctx.textAlign = 'center'

    const p1Score = String(state.score.p1).padStart(2, '0')
    const p2Score = String(state.score.p2).padStart(2, '0')

    this.ctx.fillText(p1Score, 520, 100)
    this.ctx.fillText(p2Score, 760, 100)
  }

  private drawTitle(menuSelection: number) {
    const titleFont = 'bold 120px ui-monospace, monospace'
    const taglineFont = '24px ui-monospace, monospace'
    const menuFont = 'bold 32px ui-monospace, monospace'

    // Title
    this.ctx.font = titleFont
    this.ctx.fillStyle = COLORS.p1Paddle
    this.ctx.shadowColor = COLORS.p1Paddle
    this.ctx.shadowBlur = 20
    this.ctx.textAlign = 'center'
    this.ctx.fillText('CAROM', FIELD_WIDTH / 2, 240)
    this.ctx.shadowBlur = 0

    // Tagline
    this.ctx.font = taglineFont
    this.ctx.fillStyle = COLORS.textSecondary
    this.ctx.fillText('NEON PADDLE DUEL', FIELD_WIDTH / 2, 300)

    // Menu
    this.ctx.font = menuFont
    const menuItems = ['SOLO', 'VERSUS', 'HOW TO PLAY']
    const startY = 390
    const itemSpacing = 70

    menuItems.forEach((item, i) => {
      const y = startY + i * itemSpacing
      const isSelected = i === menuSelection

      if (isSelected) {
        this.ctx.fillStyle = COLORS.p1Paddle
        this.ctx.shadowColor = COLORS.p1Paddle
        this.ctx.shadowBlur = 15
        this.ctx.fillText('▶ ' + item + ' ◀', FIELD_WIDTH / 2, y)
        this.ctx.shadowBlur = 0
      } else {
        this.ctx.fillStyle = COLORS.textSecondary
        this.ctx.fillText(item, FIELD_WIDTH / 2, y)
      }
    })

    // Instructions
    this.ctx.font = '16px ui-monospace, monospace'
    this.ctx.fillStyle = COLORS.textSecondary
    this.ctx.fillText('▲ ▼ MOVE  ENTER SELECT  M MUTE', FIELD_WIDTH / 2, 650)
  }

  private drawHowTo() {
    const titleFont = 'bold 48px ui-monospace, monospace'
    const textFont = '18px ui-monospace, monospace'

    this.ctx.font = titleFont
    this.ctx.fillStyle = COLORS.textPrimary
    this.ctx.textAlign = 'center'
    this.ctx.fillText('HOW TO PLAY', FIELD_WIDTH / 2, 100)

    this.ctx.font = textFont
    this.ctx.fillStyle = COLORS.textSecondary
    this.ctx.textAlign = 'left'

    const lines = [
      'CONTROLS:',
      'W/S or ▲/▼ - Move paddle',
      'SPACE/ENTER - Confirm menu',
      'ESC - Pause or back',
      'M - Mute audio',
      '',
      'GAMEPLAY:',
      'Score when ball passes opponent\'s goal edge.',
      'First to 11 points wins (must lead by 2).',
      'Hit the ball at different paddle angles to curve shots.',
      'Obstacles in the middle create bank shots.',
      'Paddle speed = 720 px/s (AI = 560 px/s)',
    ]

    let y = 180
    for (const line of lines) {
      if (line === '') {
        y += 20
      } else {
        this.ctx.fillText(line, 200, y)
        y += 40
      }
    }

    this.ctx.font = '16px ui-monospace, monospace'
    this.ctx.fillText('ESC to return to menu', 200, 650)
  }

  private drawCountdown(state: GameState) {
    // Show countdown number or "GO!"
    // This would need the countdown time from the game
    const font = 'bold 80px ui-monospace, monospace'
    this.ctx.font = font
    this.ctx.fillStyle = COLORS.p1Paddle
    this.ctx.textAlign = 'center'
    this.ctx.globalAlpha = 0.7
    this.ctx.fillText('READY', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 40)
    this.ctx.globalAlpha = 1
  }

  private drawPauseMenu(menuSelection: number) {
    // Semi-transparent overlay
    this.ctx.fillStyle = 'rgba(11, 14, 20, 0.8)'
    this.ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT)

    const menuFont = 'bold 48px ui-monospace, monospace'
    const buttonFont = 'bold 32px ui-monospace, monospace'

    this.ctx.font = menuFont
    this.ctx.fillStyle = COLORS.textPrimary
    this.ctx.textAlign = 'center'
    this.ctx.fillText('PAUSED', FIELD_WIDTH / 2, 200)

    this.ctx.font = buttonFont

    const buttons = ['RESUME', 'RESTART', 'QUIT']
    const startY = 350
    const spacing = 80

    buttons.forEach((btn, i) => {
      const isSelected = i === menuSelection
      if (isSelected) {
        this.ctx.fillStyle = COLORS.p1Paddle
      } else {
        this.ctx.fillStyle = COLORS.textSecondary
      }
      this.ctx.fillText(btn, FIELD_WIDTH / 2, startY + i * spacing)
    })
  }

  private drawMatchOver(state: GameState, menuSelection: number) {
    // Semi-transparent overlay
    this.ctx.fillStyle = 'rgba(11, 14, 20, 0.9)'
    this.ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT)

    const messageFont = 'bold 32px ui-monospace, monospace'
    const titleFont = 'bold 72px ui-monospace, monospace'
    const scoreFont = '48px ui-monospace, monospace'
    const menuFont = 'bold 32px ui-monospace, monospace'

    this.ctx.textAlign = 'center'
    this.ctx.fillStyle = COLORS.textSecondary
    this.ctx.font = messageFont
    this.ctx.fillText('MATCH OVER', FIELD_WIDTH / 2, 240)

    this.ctx.font = titleFont
    this.ctx.fillStyle = COLORS.p1Paddle
    const winner = state.winner === 'left' ? 'PLAYER ONE WINS' : 'PLAYER TWO WINS'
    this.ctx.fillText(winner, FIELD_WIDTH / 2, 340)

    this.ctx.font = scoreFont
    this.ctx.fillStyle = COLORS.textPrimary
    this.ctx.fillText(`${state.score.p1} - ${state.score.p2}`, FIELD_WIDTH / 2, 420)

    this.ctx.font = menuFont
    const buttons = ['PLAY AGAIN', 'MENU']
    buttons.forEach((btn, i) => {
      const y = 520 + i * 80
      if (menuSelection === i) {
        this.ctx.fillStyle = COLORS.p1Paddle
        if (i === 0) {
          this.ctx.fillText('▶ ' + btn + ' ◀', FIELD_WIDTH / 2, y)
        } else {
          this.ctx.fillText(btn, FIELD_WIDTH / 2, y)
        }
      } else {
        this.ctx.fillStyle = COLORS.textSecondary
        this.ctx.fillText(btn, FIELD_WIDTH / 2, y)
      }
    })
  }

  private drawModeLabel(state: GameState) {
    const font = '14px ui-monospace, monospace'
    this.ctx.font = font
    this.ctx.fillStyle = COLORS.textSecondary
    this.ctx.textAlign = 'left'
    this.ctx.fillText(state.mode.toUpperCase(), 40, 60)
  }

  private roundRect(x: number, y: number, width: number, height: number, radius: number) {
    this.ctx.beginPath()
    this.ctx.moveTo(x + radius, y)
    this.ctx.lineTo(x + width - radius, y)
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    this.ctx.lineTo(x + width, y + height - radius)
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    this.ctx.lineTo(x + radius, y + height)
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    this.ctx.lineTo(x, y + radius)
    this.ctx.quadraticCurveTo(x, y, x + radius, y)
    this.ctx.closePath()
  }
}
