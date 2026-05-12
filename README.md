# Bird Runner

Bird Runner is a lightweight endless-runner template built with Vite, React, React Three Fiber, Three.js, and Zustand. You control a cartoon bird across three lanes, dodge obstacles, collect coins and power-ups.

The project is designed as a small, readable starting point for arcade gameplay experiments in the browser. Geometry, effects, and audio are generated in code, so there are no external art or sound assets to manage.

## Features

- Three-lane endless runner built in 3D with React Three Fiber
- Ground running with jump and slide movement
- Coins, lives, score distance, and temporary power-ups
- Shield, magnet, and boost pickups
- Procedural sound effects created with the Web Audio API
- Keyboard and touch controls for desktop and mobile
- Centralized gameplay tuning through `src/constants.ts`
- Performance-first runtime with fixed entity pools and instanced rendering
- Lightweight Zustand store for UI snapshots and input actions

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
- `Up` / `W` / `Space`: jump
- `Down` / `S`: slide
- `Enter` / `Space`: start or restart from the menu screens

### Touch

- Tap the start screen to begin
- Swipe left or right to change lanes
- Swipe up to jump
- Swipe down to slide

## Gameplay Notes

- The run starts on the ground with three lanes.
- Difficulty ramps with distance by tightening obstacle spacing and increasing speed.
- Coins appear on the running track.
- `shield` absorbs hits.
- `magnet` pulls nearby coins in automatically.
- `boost` increases forward speed temporarily.
- The best score is kept in memory for the current session and resets on page refresh.

## Project Structure

```text
src/
  components/    3D scene objects and renderable gameplay entities
  runtime/       imperative gameplay simulation, pools, spawning, and collisions
  systems/       frame loop that steps the runtime and publishes UI snapshots
  ui/            menu, HUD, and game-over overlays
  audio.ts       procedural sound generation
  constants.ts   gameplay tuning values and shared colors
  quality.ts     runtime quality and diagnostic query flags
  store.ts       Zustand UI snapshot state and input actions
  types.ts       shared gameplay types
```

## Customization Guide

If you want to adapt this template into your own game, the main extension points are:

- `src/constants.ts`: change movement values, durations, spawn distances, and colors
- `src/runtime/GameRuntime.ts`: add new abilities, scoring rules, spawn patterns, hitboxes, or interactions
- `src/store.ts`: add UI-facing state, actions, or persistence
- `src/components/RuntimeEntities.tsx`: change instanced obstacle, coin, power-up, and particle rendering
- `src/components/`: replace the bird, environment, road, and effects
- `src/ui/`: restyle the menus and HUD or add more game feedback

## Performance Guardrails

- Moving gameplay entities should live in `GameRuntime` pools, not React state.
- Repeated objects should use `InstancedMesh` or shared geometries/materials.
- Avoid per-object lights. Use emissive materials or one shared effect light instead.
- Keep shadows for important readable objects only. Contact shadows can be disabled with `?quality=low` or `?contactShadows=0`.
- The canvas clamps device pixel ratio to `[1, 1.5]` for smoother desktop and mobile performance.
- Open the game with `?perf=1` to show FPS, draw calls, triangle count, and active pool counts.
- Current runtime caps: 48 obstacles, 120 coins, 12 power-ups, and 32 particle bursts with 8 particles each.

## Available Scripts

- `npm run dev`: start the Vite dev server
- `npm run build`: type-check and build for production
- `npm run preview`: serve the production build locally
