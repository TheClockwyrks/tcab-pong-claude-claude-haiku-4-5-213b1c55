import { Game } from './game'
import { Renderer } from './renderer'
import { InputHandler } from './input'
import { AudioManager } from './audio'
import { DebugManager } from './debug'

const app = () => {
  const canvas = document.getElementById('canvas') as HTMLCanvasElement
  if (!canvas) throw new Error('Canvas not found')

  const game = new Game()
  const renderer = new Renderer(canvas)
  const input = new InputHandler()
  const audio = new AudioManager()
  const debug = new DebugManager(game)

  debug.setRenderer(renderer)
  debug.setupDebugOverlay()

  // Initialize audio on first interaction
  let audioInitialized = false
  const initAudio = async () => {
    if (!audioInitialized) {
      await audio.initialize()
      audioInitialized = true
      document.removeEventListener('keydown', initAudio)
      document.removeEventListener('click', initAudio)
    }
  }
  document.addEventListener('keydown', initAudio)
  document.addEventListener('click', initAudio)

  // Input callbacks
  input.onMenuUp(() => {
    const sel = game.getMenuSelection()
    game.setMenuSelection(sel - 1)
  })

  input.onMenuDown(() => {
    const sel = game.getMenuSelection()
    game.setMenuSelection(sel + 1)
  })

  input.onMenuSelect(() => {
    const state = game.getState()
    const sel = game.getMenuSelection()
    if (state.screen === 'title') {
      if (sel === 0) {
        game.startMatch('solo')
      } else if (sel === 1) {
        game.startMatch('versus')
      } else if (sel === 2) {
        game.goToHowTo()
      }
    } else if (state.screen === 'howto') {
      game.goToTitle()
      game.setMenuSelection(0)
    } else if (state.screen === 'matchover') {
      if (sel === 0) {
        game.startMatch(state.mode)
        game.setMenuSelection(0)
      } else if (sel === 1) {
        game.goToTitle()
        game.setMenuSelection(0)
      }
    }
  })

  input.onMenuBack(() => {
    const state = game.getState()
    if (state.screen === 'howto') {
      game.goToTitle()
      game.setMenuSelection(0)
    } else if (state.screen === 'paused') {
      game.resumeFromPause()
    }
  })

  input.onPauseToggle(() => {
    const state = game.getState()
    if (state.screen === 'playing' || state.screen === 'countdown') {
      game.goToPaused()
    } else if (state.screen === 'paused') {
      game.resumeFromPause()
    }
  })

  input.onMuteToggle(() => {
    game.toggleMute()
    audio.setMuted(game.getState().muted)
  })

  let p1VyInput = 0
  let p2VyInput = 0

  input.onP1Up((pressed) => {
    p1VyInput = pressed ? -1 : 0
  })

  input.onP1Down((pressed) => {
    p1VyInput = pressed ? 1 : 0
  })

  input.onP2Up((pressed) => {
    p2VyInput = pressed ? -1 : 0
  })

  input.onP2Down((pressed) => {
    p2VyInput = pressed ? 1 : 0
  })

  // Animation loop
  const animate = () => {
    const state = game.getState()

    // Apply paddle movement for playing/countdown
    if (state.screen === 'playing' || state.screen === 'countdown') {
      game.updatePaddleMovement(p1VyInput, p2VyInput)
    }

    // Step physics if auto-stepping
    if (game.isAutoStep() && (state.screen === 'playing' || state.screen === 'countdown')) {
      game.step(1)
    }

    // Render
    renderer.render(state, game.physics, game.getMenuSelection())

    // Draw debug overlay
    if (debug.isDebugOverlayVisible()) {
      const ctx = canvas.getContext('2d')
      if (ctx) {
        debug.drawDebugOverlay(ctx, canvas, state)
      }
    }

    requestAnimationFrame(animate)
  }

  // Enable auto-stepping
  game.setAutoStep(true)

  animate()
}

app()
