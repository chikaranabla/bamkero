# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"WHERE IS KERO?" - A browser-based shooting game where faces fall from the sky. Players have 60 seconds to shoot Ryosuke (the target) while avoiding others.

## How to Run

Open `index.html` in a browser. No build step required.

## Game Rules

- **Duration**: 60 seconds
- **Objective**: Shoot Ryosuke's face for points, avoid shooting others

### Scoring
| Character | Points |
|-----------|--------|
| ryosuke | +100 |
| kero | -50 |
| dobby | -50 |
| yamaguchi | -50 |

## Architecture

```
bamkero/
├── index.html   # Game HTML structure (screens, UI)
├── style.css    # Retro arcade styling (neon, CRT effects)
├── game.js      # Game engine (Canvas, state, physics)
└── image/       # Character face images (PNG)
```

### game.js Structure
- `Game` class: Main game controller
- State management: start → playing → gameover
- Character spawning with increasing difficulty
- Particle system for hit effects
- Hit counter tracking per character type
