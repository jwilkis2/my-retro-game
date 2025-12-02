# Flappy Kiro 🎮

A Flappy Bird-style game featuring the Kiro mascot, built with vanilla JavaScript and HTML5 Canvas. Navigate Kiro through obstacles and achieve the highest score!

## 🎯 Features

- **Simple Controls**: Press SPACE or click to jump
- **Particle Effects**: 
  - Purple trail particles following Kiro
  - Sparkle effects when passing obstacles
  - Explosion particles on collision
  - Confetti celebration for new high scores
- **Score Tracking**: Persistent high score saved in localStorage
- **Smooth Gameplay**: 60 FPS rendering with requestAnimationFrame
- **Kiro Branding**: Custom sprite and purple color scheme (#790ECB)

## 🚀 Getting Started

### Play Instantly
Simply open `index.html` in any modern web browser. No build process or dependencies required!

### Development Server (Optional)
For live reload during development:

```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js
npx http-server -p 8000
```

Then navigate to `http://localhost:8000`

## 🎮 How to Play

1. Press **SPACE** or **click** anywhere to make Kiro jump
2. Navigate through the gaps between purple obstacles
3. Each obstacle you pass increases your score
4. Avoid hitting obstacles or the ground
5. Beat your high score and trigger confetti! 🎉

## 🛠️ Tech Stack

- **HTML5 Canvas** - 2D rendering
- **Vanilla JavaScript** - Pure ES6+, zero dependencies
- **CSS3** - Minimal styling with Kiro brand colors
- **localStorage** - Persistent high score tracking

## 📁 Project Structure

```
.
├── index.html          # Entry point with canvas setup
├── game.js             # All game logic and rendering
├── kiro-logo.png       # Kiro mascot sprite
└── README.md           # This file
```

## 🎨 Game Mechanics

- **Gravity**: 0.3 pixels/frame²
- **Jump Power**: -6 pixels/frame
- **Obstacle Speed**: 1.5 pixels/frame
- **Obstacle Gap**: 180 pixels
- **Spawn Rate**: New obstacle every 180 frames (~3 seconds)

## 🏆 High Score System

Your high score is automatically saved to your browser's localStorage and persists across sessions. Beat your record to trigger a confetti celebration!

## 🎓 Built For

AWS re:Invent workshop - Learning game development with AI assistance.

## 📝 License

Created as part of an educational workshop. Feel free to modify and learn from it!

---

Made with 💜 by the Kiro team
