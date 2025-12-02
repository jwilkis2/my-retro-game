# Project Structure

## File Organization

```
.
├── index.html          # Entry point, canvas setup, and minimal styling
├── game.js             # All game logic, rendering, and state management
├── kiro-logo.png       # Sprite image for the player character
└── .kiro/
    └── steering/       # AI assistant guidance files
```

## Code Organization (game.js)

The game follows a simple, linear structure:

1. **Canvas Setup** - Get canvas context and initialize rendering
2. **Game State** - Global variables for game state, score, frame counting
3. **Entity Definitions** - Player (kiro) and obstacles with properties
4. **Initialization** - `init()` function to reset game state
5. **Input Handling** - Event listeners for keyboard and mouse
6. **Update Logic** - `update()` function for physics and collision detection
7. **Rendering** - `draw()` function for all visual output
8. **Game Loop** - `gameLoop()` using requestAnimationFrame

## Conventions

- **Naming**: camelCase for variables and functions
- **Constants**: Inline constants for game parameters (gravity, speed, gaps)
- **State Management**: Simple string-based state machine
- **Coordinates**: Standard canvas coordinate system (0,0 at top-left)
- **Colors**: Hex codes matching Kiro brand palette (#790ECB purple, #0a0a0a black)

## Adding New Features

When extending the game:
- Keep all logic in `game.js` unless complexity requires splitting
- Add new game states to the state machine as needed
- Use the existing `update()` and `draw()` pattern for new entities
- Maintain the single-file simplicity for workshop accessibility
