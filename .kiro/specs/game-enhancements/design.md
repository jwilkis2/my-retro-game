# Design Document

## Overview

This design extends the Flappy Kiro game with two major enhancement systems: persistent score storage and a comprehensive particle effects system. The score storage system uses the browser's localStorage API to maintain game history across sessions. The particle effects system introduces a flexible particle engine that handles multiple effect types (trails, explosions, sparkles, and confetti) with shared rendering and lifecycle management.

The design maintains the existing single-file architecture while introducing modular particle management that can be easily extended with new effect types in the future.

## Architecture

### High-Level Architecture

The enhancements integrate into the existing game loop architecture:

```
Game Loop (requestAnimationFrame)
    ├── Update Phase
    │   ├── Game Logic (existing)
    │   ├── Particle System Update (new)
    │   └── Score Management (enhanced)
    └── Draw Phase
        ├── Background & Obstacles (existing)
        ├── Particle Rendering (new)
        ├── Kiro Character (existing)
        └── UI & Scores (enhanced)
```

### Score Storage Architecture

```
Game Events → Score Manager → localStorage
                    ↓
            High Score Tracking
                    ↓
            UI Display Updates
```

### Particle System Architecture

```
Game Events → Particle Spawner → Particle Array
                                      ↓
                              Particle Updater
                                      ↓
                              Particle Renderer
                                      ↓
                              Cleanup (remove dead particles)
```

## Components and Interfaces

### 1. Score Storage Manager

**Purpose:** Manages persistent storage and retrieval of game scores

**Data Structure:**
```javascript
{
    highScore: number,
    currentScore: number
}
```

**Key Functions:**
- `loadHighScore()`: Retrieves high score from localStorage, returns 0 if none exists
- `saveHighScore(score)`: Saves new high score to localStorage
- `checkAndUpdateHighScore(currentScore)`: Compares current score with high score, updates if higher, returns boolean indicating if new high score achieved

**Storage Key:** `'flappyKiroHighScore'`

### 2. Particle System

**Purpose:** Unified system for managing all particle effects

**Particle Base Structure:**
```javascript
{
    x: number,           // Position X
    y: number,           // Position Y
    vx: number,          // Velocity X
    vy: number,          // Velocity Y
    life: number,        // Remaining lifetime (0-1)
    decay: number,       // Decay rate per frame
    size: number,        // Particle size
    color: string,       // Particle color
    type: string,        // 'trail' | 'explosion' | 'sparkle' | 'confetti'
    rotation: number     // For confetti (optional)
}
```

**Particle Array:**
```javascript
const particles = [];  // Global array holding all active particles
```

**Key Functions:**

- `spawnTrailParticle(x, y)`: Creates trail particle at Kiro's position
- `spawnExplosionParticles(x, y, count)`: Creates burst of explosion particles
- `spawnSparkleParticles(x, y, count)`: Creates sparkle particles for obstacle clear
- `spawnConfettiParticles(count)`: Creates confetti particles across screen
- `updateParticles()`: Updates all particles (position, velocity, life)
- `drawParticles()`: Renders all active particles
- `cleanupParticles()`: Removes dead particles (life <= 0)

### 3. Enhanced Game State

**Additions to existing game state:**
```javascript
let highScore = 0;           // Loaded from localStorage
let isNewHighScore = false;  // Flag for confetti trigger
let confettiTriggered = false; // Prevent multiple confetti spawns
```

### 4. Effect Trigger Points

**Integration points in existing game logic:**

- **Trail Particles**: Spawn in `update()` during 'playing' state every 2-3 frames
- **Explosion Particles**: Spawn in collision detection when `gameState` changes to 'gameOver'
- **Sparkle Particles**: Spawn when obstacle is scored (when `obstacles[i].scored` becomes true)
- **Confetti Particles**: Spawn once when `currentScore > highScore` for the first time

## Data Models

### Particle Types Configuration

```javascript
const PARTICLE_CONFIG = {
    trail: {
        size: 4,
        decay: 0.02,
        colors: ['#790ECB', '#9D4EDB'],
        spawnRate: 3  // frames between spawns
    },
    explosion: {
        size: 6,
        decay: 0.015,
        count: 20,
        colors: ['#FF6B6B', '#FFA500', '#FFD700'],
        speed: 3
    },
    sparkle: {
        size: 5,
        decay: 0.025,
        count: 12,
        colors: ['#FFD700', '#FFF700', '#FFFF00'],
        speed: 2
    },
    confetti: {
        size: 8,
        decay: 0.008,
        count: 50,
        colors: ['#790ECB', '#FF6B6B', '#FFD700', '#4ECDC4', '#FF6B9D'],
        gravity: 0.15,
        rotationSpeed: 0.1
    }
};
```

### localStorage Schema

```javascript
// Key: 'flappyKiroHighScore'
// Value: string representation of number
// Example: "42"
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Score Persistence Properties

**Property 1: Score persistence on game end**
*For any* game session with a final score, when the game ends, querying localStorage should return that score value.
**Validates: Requirements 1.1**

**Property 2: High score loading on initialization**
*For any* value stored in localStorage under the high score key, when the game initializes, the high score variable should equal that stored value.
**Validates: Requirements 1.2**

**Property 3: High score update when exceeded**
*For any* current score that exceeds the stored high score, the Game System should update localStorage with the new higher score.
**Validates: Requirements 1.3**

**Property 4: Game over display includes both scores**
*For any* game over state with a current score and high score, the rendered output should contain both score values.
**Validates: Requirements 1.4**

### Particle Lifecycle Properties

**Property 5: Particle life decay**
*For any* active particle, after updating for N frames, its life value should be less than its initial life value by N × decay rate.
**Validates: Requirements 2.2, 4.4**

**Property 6: Dead particle cleanup**
*For any* particle with life <= 0, after cleanup is executed, that particle should not exist in the particles array.
**Validates: Requirements 2.3, 3.5, 4.5**

**Property 7: Particle physics updates**
*For any* particle with gravity applied, after updating for N frames, its vertical velocity should increase by N × gravity value.
**Validates: Requirements 2.4, 3.4, 5.4**

### Trail Particle Properties

**Property 8: Trail particle spawning during flight**
*For any* game state of 'playing', after running for N frames where N is greater than the spawn rate, the particles array should contain trail particles.
**Validates: Requirements 2.1**

**Property 9: Trail particle cleanup on game over**
*For any* game state transition from 'playing' to 'gameOver', all trail particles should be removed from the particles array.
**Validates: Requirements 2.5**

### Explosion Particle Properties

**Property 10: Explosion spawning on collision**
*For any* collision event, the particles array should contain explosion particles at the collision coordinates.
**Validates: Requirements 3.1**

**Property 11: Explosion particle velocity diversity**
*For any* set of explosion particles spawned from a single event, the particles should have different velocity vectors pointing in multiple directions.
**Validates: Requirements 3.2, 3.3**

### Sparkle Particle Properties

**Property 12: Sparkle spawning on obstacle clear**
*For any* obstacle that transitions from unscored to scored, the particles array should contain sparkle particles at Kiro's position.
**Validates: Requirements 4.1**

**Property 13: Sparkle particle colors match brand palette**
*For any* sparkle particle created, its color property should be one of the defined Kiro brand colors (gold/yellow spectrum).
**Validates: Requirements 4.2**

**Property 14: Sparkle particle upward velocity**
*For any* sparkle particle created, its vertical velocity should be negative (upward) and horizontal velocity should be non-zero (outward).
**Validates: Requirements 4.3**

### Confetti Particle Properties

**Property 15: Confetti spawning on new high score**
*For any* score that exceeds the previous high score for the first time in a session, the particles array should contain confetti particles.
**Validates: Requirements 5.1**

**Property 16: Confetti color variety**
*For any* set of confetti particles spawned, the particles should use multiple different colors from the Kiro brand palette.
**Validates: Requirements 5.2**

**Property 17: Confetti rotation and falling**
*For any* confetti particle created, it should have both a falling velocity (positive vy) and a rotation property defined.
**Validates: Requirements 5.3**

**Property 18: Confetti persistence through game over**
*For any* confetti particles active when game state changes to 'gameOver', those particles should remain in the particles array and continue updating.
**Validates: Requirements 5.5**

## Error Handling

### localStorage Errors

**Scenario:** localStorage is unavailable or quota exceeded
**Handling:** 
- Wrap all localStorage operations in try-catch blocks
- Fall back to in-memory high score tracking if localStorage fails
- Log errors to console for debugging
- Game continues to function without persistence

**Example:**
```javascript
function saveHighScore(score) {
    try {
        localStorage.setItem('flappyKiroHighScore', score.toString());
    } catch (e) {
        console.warn('Failed to save high score:', e);
        // Continue with in-memory tracking
    }
}
```

### Particle System Errors

**Scenario:** Particle array grows too large (memory concern)
**Handling:**
- Implement maximum particle count limit (e.g., 500 particles)
- When limit reached, remove oldest particles first
- Prioritize confetti and explosion effects over trail particles

**Scenario:** Invalid particle properties
**Handling:**
- Validate particle properties on creation
- Use default values for missing properties
- Skip rendering of malformed particles

## Testing Strategy

### Unit Testing Approach

The game will use minimal unit tests focused on critical logic:

**Score Management Tests:**
- Test `loadHighScore()` with empty localStorage
- Test `loadHighScore()` with existing value
- Test `saveHighScore()` updates localStorage correctly
- Test `checkAndUpdateHighScore()` returns true for new high score
- Test `checkAndUpdateHighScore()` returns false when not exceeded

**Particle Creation Tests:**
- Test each spawn function creates correct particle type
- Test explosion particles have outward velocities
- Test sparkle particles have upward velocities
- Test confetti particles have rotation property

### Property-Based Testing Approach

Property-based testing will verify universal behaviors across many random inputs using **fast-check** library for JavaScript.

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with format: `**Feature: game-enhancements, Property {number}: {property_text}**`
- Each correctness property implemented by a SINGLE property-based test

**Property Test Categories:**

1. **Score Persistence Properties (Properties 1-4)**
   - Generate random scores (0-10000)
   - Test localStorage round-trip consistency
   - Verify high score update logic

2. **Particle Lifecycle Properties (Properties 5-7)**
   - Generate random particle configurations
   - Test life decay over multiple frames
   - Verify cleanup removes dead particles
   - Test physics updates (gravity, velocity)

3. **Particle Spawning Properties (Properties 8, 10, 12, 15)**
   - Generate random game states
   - Verify correct particle types spawn on events
   - Test particle positioning

4. **Particle Behavior Properties (Properties 9, 11, 13, 14, 16, 17, 18)**
   - Test trail cleanup on state change
   - Verify velocity diversity in explosions
   - Test color palette compliance
   - Verify confetti persistence

**Test File Structure:**
```
tests/
  ├── score-storage.test.js      # Unit tests for score management
  ├── particle-system.test.js    # Unit tests for particle creation
  └── properties.test.js         # All property-based tests
```

### Integration Testing

**Manual Testing Checklist:**
- Play game and verify trail particles appear during flight
- Collide with obstacle and verify explosion effect
- Pass through obstacles and verify sparkle effects
- Achieve new high score and verify confetti celebration
- Restart game and verify high score persists
- Test in different browsers (Chrome, Firefox, Safari)

### Performance Testing

**Metrics to Monitor:**
- Frame rate should maintain 60 FPS with 200+ active particles
- localStorage operations should complete in < 5ms
- Particle cleanup should prevent memory leaks

**Testing Approach:**
- Use browser DevTools Performance profiler
- Monitor particle array length during extended gameplay
- Verify no frame drops during confetti spawns

## Implementation Notes

### Rendering Order

Particles should be rendered in specific order for proper visual layering:
1. Background and obstacles (existing)
2. Trail particles (behind Kiro)
3. Kiro character (existing)
4. Explosion particles (in front of Kiro)
5. Sparkle particles (in front of Kiro)
6. Confetti particles (in front of everything)
7. UI and scores (existing)

### Performance Optimizations

1. **Particle Pooling:** Reuse particle objects instead of creating new ones
2. **Batch Rendering:** Group particles by color to reduce context state changes
3. **Culling:** Skip updating particles that are far off-screen
4. **Throttling:** Limit trail particle spawn rate to every 2-3 frames

### Browser Compatibility

- localStorage is supported in all modern browsers (IE8+)
- Canvas particle rendering works in all target browsers
- No polyfills required for workshop environment

### Future Enhancements

Potential additions not in current scope:
- Sound effects for particle events
- Particle texture/sprite support
- Advanced particle physics (wind, turbulence)
- Particle editor for custom effects
- Score history graph showing progress over time
