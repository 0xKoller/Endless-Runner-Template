# Sky Runner

Sky Runner is a lightweight endless-runner template built with Vite, React, React Three Fiber, Three.js, and Zustand. You control a cartoon bird across three lanes, dodge obstacles, collect coins and power-ups, and periodically switch into a sky-flight phase with a different movement model.

The project is designed as a small, readable starting point for arcade gameplay experiments in the browser. Geometry, effects, and audio are generated in code, so there are no external art or sound assets to manage.

## Features

- Three-lane endless runner built in 3D with React Three Fiber
- Ground running with jump and slide movement
- Sky phase with vertical flight movement
- Coins, lives, score distance, and temporary power-ups
- Shield, magnet, and boost pickups
- Procedural sound effects created with the Web Audio API
- Keyboard and touch controls for desktop and mobile
- Centralized gameplay tuning through `src/constants.ts`
- Simple Zustand store and isolated gameplay systems for spawning, collisions, and ticking

## Tech Stack

- Vite
- React 18
- TypeScript
- Three.js
- React Three Fiber
- `@react-three/drei`
- Zustand

## Getting Started

### Prerequisites

- A current Node.js LTS release
- npm

### Install

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Then open the local Vite URL printed in the terminal.

### Create a production build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Controls

### Keyboard

- `Left` / `A`: move left
- `Right` / `D`: move right
- `Up` / `W` / `Space`: jump on the ground, move up in sky phase
- `Down` / `S`: slide on the ground, move down in sky phase
- `Enter` / `Space`: start or restart from the menu screens

### Touch

- Tap the start screen to begin
- Swipe left or right to change lanes
- Swipe up to jump
- Swipe down to slide
- During sky phase, vertical swipes move the bird up or down

## Gameplay Notes

- The run starts on the ground with three lanes.
- Difficulty ramps with distance by tightening obstacle spacing and increasing speed.
- About every 50 seconds, the game transitions into a sky phase.
- Ground obstacles are replaced by cloud obstacles during sky phase.
- Coins can appear in both phases.
- `shield` absorbs hits.
- `magnet` pulls nearby coins in automatically.
- `boost` increases forward speed temporarily.
- The best score is kept in memory for the current session and resets on page refresh.

## Project Structure

```text
src/
  components/    3D scene objects and renderable gameplay entities
  systems/       frame loop, spawning, and collision logic
  ui/            menu, HUD, and game-over overlays
  audio.ts       procedural sound generation
  constants.ts   gameplay tuning values and shared colors
  store.ts       Zustand game state and actions
  types.ts       shared gameplay types
```

## Customization Guide

If you want to adapt this template into your own game, the main extension points are:

- `src/constants.ts`: change movement values, durations, spawn distances, colors, and phase timing
- `src/store.ts`: add new abilities, scoring rules, game phases, or persistence
- `src/systems/SpawnManager.tsx`: control obstacle patterns, coin formations, and power-up frequency
- `src/systems/CollisionSystem.tsx`: tune hitboxes and add new interactions
- `src/components/`: replace the bird, environment, road, obstacles, and effects
- `src/ui/`: restyle the menus and HUD or add more game feedback

## Available Scripts

- `npm run dev`: start the Vite dev server
- `npm run build`: type-check and build for production
- `npm run preview`: serve the production build locally
