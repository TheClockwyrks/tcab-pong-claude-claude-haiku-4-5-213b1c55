export class SeededRandom {
  private seed: number

  constructor(seed?: number) {
    this.seed = seed !== undefined ? Math.abs(seed) : Math.random() * 0xffffffff
  }

  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) % 2147483648
    return this.seed / 2147483648
  }

  nextInt(max: number): number {
    return Math.floor(this.next() * max)
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function distance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1
  const dy = y2 - y1
  return Math.hypot(dx, dy)
}

export function angle(x1: number, y1: number, x2: number, y2: number): number {
  return Math.atan2(y2 - y1, x2 - x1)
}
