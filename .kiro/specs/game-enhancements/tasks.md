# Implementation Plan

- [x] 1. Implement score persistence system
  - Create localStorage wrapper functions for saving and loading high scores
  - Add high score variable to game state
  - Integrate score saving on game over
  - Update UI to display both current score and high score on game over screen
  - Handle edge case when no previous high score exists (initialize to 0)
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ]* 1.1 Write property test for score persistence
  - **Property 1: Score persistence on game end**
  - **Property 2: High score loading on initialization**
  - **Property 3: High score update when exceeded**
  - **Validates: Requirements 1.1, 1.2, 1.3**

- [ ]* 1.2 Write unit tests for score storage functions
  - Test loadHighScore with empty and existing localStorage
  - Test saveHighScore updates localStorage correctly
  - Test checkAndUpdateHighScore logic
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Create particle system foundation
  - Define particle data structure and global particles array
  - Implement particle configuration constants for all effect types
  - Create updateParticles() function to handle position, velocity, and life decay
  - Create drawParticles() function to render all active particles
  - Create cleanupParticles() function to remove dead particles
  - Integrate particle update and draw calls into main game loop
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.4, 4.4, 5.4_

- [ ]* 2.1 Write property test for particle lifecycle
  - **Property 5: Particle life decay**
  - **Property 6: Dead particle cleanup**
  - **Property 7: Particle physics updates**
  - **Validates: Requirements 2.2, 2.3, 2.4, 3.4, 4.4, 5.4**

- [x] 3. Implement trail particle effects
  - Create spawnTrailParticle() function
  - Add trail particle spawning in update() during 'playing' state (every 2-3 frames)
  - Configure trail particles with purple colors and appropriate decay rate
  - Implement trail particle cleanup when game state changes to 'gameOver'
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ]* 3.1 Write property test for trail particles
  - **Property 8: Trail particle spawning during flight**
  - **Property 9: Trail particle cleanup on game over**
  - **Validates: Requirements 2.1, 2.5**

- [x] 4. Implement explosion and sparkle particle effects
  - Create spawnExplosionParticles() function with random outward velocities
  - Trigger explosion particles on collision detection
  - Create spawnSparkleParticles() function with upward/outward velocities
  - Trigger sparkle particles when obstacle is successfully scored
  - Configure explosion particles with warm colors (red, orange, gold)
  - Configure sparkle particles with bright gold/yellow colors
  - Apply gravity to explosion particles
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ]* 4.1 Write property test for explosion particles
  - **Property 10: Explosion spawning on collision**
  - **Property 11: Explosion particle velocity diversity**
  - **Validates: Requirements 3.1, 3.2, 3.3**

- [ ]* 4.2 Write property test for sparkle particles
  - **Property 12: Sparkle spawning on obstacle clear**
  - **Property 13: Sparkle particle colors match brand palette**
  - **Property 14: Sparkle particle upward velocity**
  - **Validates: Requirements 4.1, 4.2, 4.3**

- [x] 5. Implement confetti celebration effect
  - Create spawnConfettiParticles() function with random positions across screen
  - Add high score detection logic to trigger confetti on first time exceeding previous high score
  - Configure confetti with multiple Kiro brand colors
  - Add rotation property and rotation updates to confetti particles
  - Apply gravity to confetti particles for falling effect
  - Ensure confetti persists through game over state transition
  - Add flag to prevent multiple confetti spawns in same session
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ]* 5.1 Write property test for confetti particles
  - **Property 15: Confetti spawning on new high score**
  - **Property 16: Confetti color variety**
  - **Property 17: Confetti rotation and falling**
  - **Property 18: Confetti persistence through game over**
  - **Validates: Requirements 5.1, 5.2, 5.3, 5.5**

- [x] 6. Final checkpoint - Ensure all features work together
  - Ensure all tests pass, ask the user if questions arise
  - Verify trail particles appear during flight
  - Verify explosion effect on collision
  - Verify sparkle effect when passing obstacles
  - Verify confetti on new high score
  - Verify high score persists across page reloads
  - Test performance with many active particles
