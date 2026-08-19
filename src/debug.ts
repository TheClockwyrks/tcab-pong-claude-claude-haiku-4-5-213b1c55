import { Game } from './game'
import { Snapshot, BallState, PaddleState, Mode } from './types'
import { Renderer } from './renderer'

export interface CaromDebugAPI {
  version: number
  reset: (options?: { seed?: number }) => void
  step: (ticks: number) => void
  setAutoStep: (enabled: boolean) => void
  snapshot: () => Snapshot
  startMatch: (mode: Mode) => void
  serve: () => void
  setScore: (p1: number, p2: number) => void
  setPaddle: (side: 'left' | 'right', state: PaddleState) => void
  setBall: (index: number, state: BallState) => void
  setAiControl: (enabled: boolean) => void
  keyDown: (code: string) => void
  keyUp: (code: string) => void
  press: (code: string) => void
}

export class DebugManager {
  private game: Game
  private debugOverlayVisible = false
  private renderer: Renderer | null = null

  constructor(game: Game) {
    this.game = game
    this.setupAPI()
  }

  setRenderer(renderer: Renderer) {
    this.renderer = renderer
  }

  private setupAPI() {
    const api: CaromDebugAPI = {
      version: 1,

      reset: (options?: { seed?: number }) => {
        this.game.reset(options?.seed)
      },

      step: (ticks: number) => {
        if (typeof ticks !== 'number' || ticks < 0 || !Number.isInteger(ticks)) {
          throw new Error('ticks must be a non-negative integer')
        }
        this.game.step(ticks)
      },

      setAutoStep: (enabled: boolean) => {
        this.game.setAutoStep(enabled)
      },

      snapshot: () => {
        return this.game.snapshot()
      },

      startMatch: (mode: Mode) => {
        if (mode !== 'solo' && mode !== 'versus') {
          throw new Error('mode must be "solo" or "versus"')
        }
        this.game.startMatch(mode)
      },

      serve: () => {
        this.game.serve()
      },

      setScore: (p1: number, p2: number) => {
        this.game.setScore(p1, p2)
      },

      setPaddle: (side: 'left' | 'right', state: PaddleState) => {
        if (state.cy !== undefined) {
          this.game.setPaddle(side, state.cy, state.vy)
        } else if (state.vy !== undefined) {
          this.game.setPaddle(side, undefined, state.vy)
        }
      },

      setBall: (index: number, state: BallState) => {
        if (index !== 0) {
          throw new Error('only ball index 0 exists')
        }
        this.game.setBall(state)
      },

      setAiControl: (enabled: boolean) => {
        this.game.setAiControl(enabled)
      },

      keyDown: (code: string) => {
        // Dispatch keyboard event
        const event = new KeyboardEvent('keydown', { code })
        document.dispatchEvent(event)
      },

      keyUp: (code: string) => {
        const event = new KeyboardEvent('keyup', { code })
        document.dispatchEvent(event)
      },

      press: (code: string) => {
        api.keyDown(code)
        api.keyUp(code)
      },
    }

    ;(window as any).__carom = api
  }

  setupDebugOverlay() {
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Backquote') {
        this.debugOverlayVisible = !this.debugOverlayVisible
      }
    })
  }

  isDebugOverlayVisible(): boolean {
    return this.debugOverlayVisible
  }

  drawDebugOverlay(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, state: any) {
    if (!this.debugOverlayVisible) return

    const font = '12px ui-monospace, monospace'
    const lineHeight = 16
    let y = 20

    ctx.font = font
    ctx.fillStyle = '#8a94a6'
    ctx.textAlign = 'left'

    const lines = [
      `Screen: ${state.screen}`,
      `Mode: ${state.mode}`,
      `Score: ${state.score.p1} - ${state.score.p2}`,
      `Ball: x=${Math.round(state.ball.x)} y=${Math.round(state.ball.y)}`,
      `Ball vel: vx=${Math.round(state.ball.vx)} vy=${Math.round(state.ball.vy)}`,
      `Ball: speed=${Math.round(state.ball.speed)} spin=${Math.round(state.ball.spin)}`,
      `L Paddle: cy=${Math.round(state.paddles.left.cy)} vy=${state.paddles.left.vy}`,
      `R Paddle: cy=${Math.round(state.paddles.right.cy)} vy=${state.paddles.right.vy}`,
      `Muted: ${state.muted}`,
      `SimTime: ${Math.round(state.simTime * 100) / 100}s`,
    ]

    ctx.globalAlpha = 0.7
    ctx.fillStyle = '#0b0e14'
    ctx.fillRect(10, 10, 300, 20 + lines.length * lineHeight)
    ctx.globalAlpha = 1

    ctx.fillStyle = '#8a94a6'
    for (const line of lines) {
      ctx.fillText(line, 20, y)
      y += lineHeight
    }
  }
}
