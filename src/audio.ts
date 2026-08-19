export class AudioManager {
  private audioContext: AudioContext | null = null
  private muted = false

  async initialize() {
    if (this.audioContext) return
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume()
      }
    } catch (e) {
      console.warn('Audio context failed to initialize', e)
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted
  }

  playPaddleHit() {
    if (this.muted || !this.audioContext) return
    this.playBeep(800, 0.05, 0.15)
  }

  playWallBounce() {
    if (this.muted || !this.audioContext) return
    this.playBeep(600, 0.04, 0.12)
  }

  playScore() {
    if (this.muted || !this.audioContext) return
    this.playBeep(1200, 0.1, 0.3)
  }

  private playBeep(frequency: number, duration: number, volume: number = 0.3) {
    if (!this.audioContext) return

    const osc = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()

    osc.frequency.value = frequency
    osc.type = 'sine'

    gain.gain.setValueAtTime(volume, this.audioContext.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration)

    osc.connect(gain)
    gain.connect(this.audioContext.destination)

    osc.start(this.audioContext.currentTime)
    osc.stop(this.audioContext.currentTime + duration)
  }
}
