export class InputHandler {
  private keysPressed = new Set<string>()
  private menuSelection = 0
  private menuItems = ['SOLO', 'VERSUS', 'HOW TO PLAY']
  private callbacks: {
    menuUp?: () => void
    menuDown?: () => void
    menuSelect?: () => void
    menuBack?: () => void
    pauseToggle?: () => void
    muteToggle?: () => void
    p1Up?: (pressed: boolean) => void
    p1Down?: (pressed: boolean) => void
    p2Up?: (pressed: boolean) => void
    p2Down?: (pressed: boolean) => void
  } = {}

  constructor() {
    document.addEventListener('keydown', (e) => this.onKeyDown(e))
    document.addEventListener('keyup', (e) => this.onKeyUp(e))
  }

  private onKeyDown(e: KeyboardEvent) {
    this.keyDown(e.code)
  }

  private onKeyUp(e: KeyboardEvent) {
    this.keyUp(e.code)
  }

  keyDown(code: string) {
    if (this.keysPressed.has(code)) return

    this.keysPressed.add(code)

    // Menu navigation
    if (code === 'ArrowUp' || code === 'KeyW') {
      this.callbacks.p1Up?.(true)
      if (this.isMenuScreen()) {
        this.menuSelection = (this.menuSelection - 1 + this.menuItems.length) % this.menuItems.length
        this.callbacks.menuUp?.()
      }
    }
    if (code === 'ArrowDown' || code === 'KeyS') {
      this.callbacks.p1Down?.(true)
      if (this.isMenuScreen()) {
        this.menuSelection = (this.menuSelection + 1) % this.menuItems.length
        this.callbacks.menuDown?.()
      }
    }

    // Up/Down for player 2
    if (code === 'ArrowUp') {
      this.callbacks.p2Up?.(true)
    }
    if (code === 'ArrowDown') {
      this.callbacks.p2Down?.(true)
    }

    // Menu confirm
    if (code === 'Enter' || code === 'Space') {
      this.callbacks.menuSelect?.()
    }

    // Back
    if (code === 'Escape') {
      this.callbacks.menuBack?.()
    }

    // Pause
    if (code === 'KeyP' || code === 'Escape') {
      this.callbacks.pauseToggle?.()
    }

    // Mute
    if (code === 'KeyM') {
      this.callbacks.muteToggle?.()
    }
  }

  keyUp(code: string) {
    this.keysPressed.delete(code)

    if (code === 'ArrowUp' || code === 'KeyW') {
      this.callbacks.p1Up?.(false)
    }
    if (code === 'ArrowDown' || code === 'KeyS') {
      this.callbacks.p1Down?.(false)
    }
    if (code === 'ArrowUp') {
      this.callbacks.p2Up?.(false)
    }
    if (code === 'ArrowDown') {
      this.callbacks.p2Down?.(false)
    }
  }

  press(code: string) {
    this.keyDown(code)
    this.keyUp(code)
  }

  isKeyPressed(code: string): boolean {
    return this.keysPressed.has(code)
  }

  getMenuSelection(): number {
    return this.menuSelection
  }

  setMenuSelection(index: number) {
    this.menuSelection = Math.max(0, Math.min(index, this.menuItems.length - 1))
  }

  getMenuItems(): string[] {
    return this.menuItems
  }

  onMenuUp(cb: () => void) {
    this.callbacks.menuUp = cb
  }

  onMenuDown(cb: () => void) {
    this.callbacks.menuDown = cb
  }

  onMenuSelect(cb: () => void) {
    this.callbacks.menuSelect = cb
  }

  onMenuBack(cb: () => void) {
    this.callbacks.menuBack = cb
  }

  onPauseToggle(cb: () => void) {
    this.callbacks.pauseToggle = cb
  }

  onMuteToggle(cb: () => void) {
    this.callbacks.muteToggle = cb
  }

  onP1Up(cb: (pressed: boolean) => void) {
    this.callbacks.p1Up = cb
  }

  onP1Down(cb: (pressed: boolean) => void) {
    this.callbacks.p1Down = cb
  }

  onP2Up(cb: (pressed: boolean) => void) {
    this.callbacks.p2Up = cb
  }

  onP2Down(cb: (pressed: boolean) => void) {
    this.callbacks.p2Down = cb
  }

  private isMenuScreen(): boolean {
    // This will be set by the main app
    return true
  }
}
