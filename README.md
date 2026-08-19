# Carom — Neon Paddle Duel

A neon top-down paddle duel game that runs entirely in the browser. Two paddles face off across a dark field while a ball ricochets between them, off the walls, and off fixed obstacles in the middle. Skilled play is about shaping the ball's path through spin—the motion of a paddle at the moment it strikes the ball curves the ball's flight afterward.

## Features

- **Spin Mechanic**: Paddle velocity at contact time curves the ball's flight path, enabling curved shots and strategic play
- **Obstacle Puzzles**: Fixed obstacles in the middle field create bank-shot opportunities
- **Motion Trail**: A fading tail traces the ball's recent path, making speed and spin legible in motion
- **Two Game Modes**:
  - **Solo**: Play against an AI opponent (beatable but competent)
  - **Versus**: Local two-player matches
- **Neon Visuals**: Clean, minimalist neon-on-charcoal aesthetic with soft glow effects
- **Web Audio**: Synthesized sound effects for paddle hits, wall bounces, and scoring
- **Debug API**: Full `window.__carom` API for automation, testing, and reproducible scenarios
- **Deterministic Physics**: Fixed 120 Hz timestep with seeded randomness for perfect reproducibility

## Quick Start

### Install dependencies
```bash
npm install
```

### Development server
```bash
npm run dev
```
Then open `http://localhost:5173` in your browser.

### Production build
```bash
npm run build
```
The game will be built into `dist/` and can be served as a static site.

## Controls

### Menus
- **↑/↓** or **W/S**: Navigate menu items
- **Enter** or **Space**: Confirm selection
- **Esc**: Go back

### Solo Mode (Player 1 vs AI)
- **W/S** or **↑/↓**: Move your paddle
- **P** or **Esc**: Pause
- **M**: Toggle mute

### Versus Mode (2-Player Local)
- **Player 1**: **W/S** to move paddle
- **Player 2**: **↑/↓** to move paddle
- **P** or **Esc**: Pause
- **M**: Toggle mute

### Debug & Development
- **Backtick (`)**: Toggle debug overlay
- Use `window.__carom` API to:
  - `reset()`: Return to title screen
  - `startMatch(mode)`: Start a match ('solo' or 'versus')
  - `step(ticks)`: Advance physics by N ticks
  - `setAutoStep(enabled)`: Enable/disable real-time stepping
  - `snapshot()`: Get current game state
  - `setPaddle(side, {cy, vy})`: Position and move paddles
  - `setBall(0, {x, y, vx, vy, spin})`: Position and aim ball
  - And more—see `specs/instrumentation.md`

## Gameplay

### Scoring
- A point is scored when the ball passes beyond a goal edge (left or right)
- First to 11 points wins; must lead by at least 2 (deuce at 10-10)

### Spin & Curves
- Hit the ball with a moving paddle to add spin (curve)
- Spin decays over time but persists through walls and obstacles
- Use spin to curve shots around obstacles or wrong-foot opponents
- Maximize paddle speed (720 px/s for player, 560 px/s for AI) at contact time

### Obstacles
- Two fixed obstacles sit mirror-symmetrically in the field center
- Reflect the ball's trajectory (preserving spin)
- Enable bank shots and complex rally patterns

## Architecture

- **Physics**: Deterministic fixed-timestep (120 Hz) simulation with seeded randomness
- **Rendering**: Canvas 2D with real-time glow effects and motion trails
- **Input**: Keyboard-driven with menu navigation and play controls
- **Audio**: Web Audio API synthesized beeps (no audio files)
- **AI**: Beatable opponent with reaction delay and speed limits
- **Debug API**: Full automation and state inspection for testing and reproducibility

## Technology

- **Language**: TypeScript
- **Build**: Vite
- **Rendering**: Canvas 2D
- **Audio**: Web Audio API
- **Testing**: Playwright (for proof-of-implementation captures)

## Project Structure

```
├── src/
│   ├── main.ts          # Application entry point
│   ├── types.ts         # Type definitions and constants
│   ├── game.ts          # Game state and logic
│   ├── physics.ts       # Physics simulation (deterministic, steppable)
│   ├── renderer.ts      # Canvas rendering
│   ├── input.ts         # Keyboard input handling
│   ├── audio.ts         # Web Audio API wrapper
│   ├── ai.ts            # AI opponent logic
│   ├── debug.ts         # Debug API and overlay
│   └── utils.ts         # Utility functions
├── dist/                # Production build output
├── proof/               # Proof-of-implementation screenshots and video
├── index.html           # HTML entry point
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project metadata and dependencies
```

## Specifications

Full implementation details are documented in:
- `specs/overview.md` — Overview, requirements, and visual design
- `specs/playfield.md` — Field geometry, paddles, obstacles, and ball
- `specs/balls.md` — Ball physics, spin mechanic, and serving
- `specs/ui.md` — Menus, screens, and game flow
- `specs/modes/single-player.md` — Solo mode and AI opponent
- `specs/modes/versus.md` — Versus mode controls
- `specs/instrumentation.md` — Debug API and automation
- `specs/proof.md` — Proof-of-implementation requirements

## Build and Deployment

The project uses a standard Node.js + npm workflow:

1. `npm ci` installs dependencies from `package-lock.json`
2. `npm run build` produces a static site in `dist/`
3. Serve `dist/` with any static file server (no backend required)

The game runs entirely in the browser with no backend, database, or network calls.

## License

Made as a neon paddle duel for the browser.
