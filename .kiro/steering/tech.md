# Tech Stack

## Core Technologies
- **HTML5 Canvas** - Rendering engine for 2D graphics
- **Vanilla JavaScript** - No frameworks, pure ES6+ JavaScript
- **CSS3** - Minimal styling for layout and visual effects

## Architecture
- Single-page application with no build process
- Game loop using `requestAnimationFrame` for smooth 60 FPS rendering
- State machine pattern for game states (start, playing, gameOver)
- Object-oriented approach for game entities (player, obstacles)

## Key Libraries
None - this is a zero-dependency project using native browser APIs.

## Running the Game
Simply open `index.html` in a modern web browser. No build step or server required.

For development with live reload:
```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js (if http-server is installed)
npx http-server -p 8000
```

Then navigate to `http://localhost:8000`

## Browser Compatibility
Requires modern browser with Canvas API support (Chrome, Firefox, Safari, Edge).
