import { useCallback, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { initAudio, playSound } from '../audio'
import { gameRuntime } from '../runtime/GameRuntime'
import { useGameStore } from '../store'

const UI_SNAPSHOT_INTERVAL = 0.1

export default function GameLoop() {
  const publishSnapshot = useGameStore((s) => s.applyRuntimeSnapshot)
  const switchLane = useGameStore((s) => s.switchLane)
  const jump = useGameStore((s) => s.jump)
  const slide = useGameStore((s) => s.slide)
  const startGame = useGameStore((s) => s.startGame)
  const snapshotTimerRef = useRef(0)

  useFrame((_, delta) => {
    gameRuntime.step(delta)

    const events = gameRuntime.consumeEvents()
    for (let i = 0; i < events.length; i++) {
      if (events[i].type === 'sound') playSound(events[i].sound)
    }

    snapshotTimerRef.current += delta
    const hasDirtySnapshot = gameRuntime.consumeSnapshotDirty()
    const shouldPublish =
      events.length > 0 ||
      hasDirtySnapshot ||
      (gameRuntime.isRunning() && snapshotTimerRef.current >= UI_SNAPSHOT_INTERVAL)

    if (shouldPublish) {
      snapshotTimerRef.current = 0
      publishSnapshot(gameRuntime.getSnapshot())
    }
  })

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const p = useGameStore.getState().phase
      if (p === 'menu' || p === 'gameover') {
        if (e.code === 'Space' || e.code === 'Enter') {
          initAudio()
          startGame()
        }
        return
      }

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          switchLane(-1)
          break
        case 'ArrowRight':
        case 'KeyD':
          switchLane(1)
          break
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          jump()
          break
        case 'ArrowDown':
        case 'KeyS':
          slide()
          break
      }
    },
    [switchLane, jump, slide, startGame]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  useEffect(() => {
    let touchStartX = 0
    let touchStartY = 0
    let touchStartTime = 0

    const onTouchStart = (e: TouchEvent) => {
      const p = useGameStore.getState().phase
      if (p === 'menu' || p === 'gameover') {
        initAudio()
        startGame()
        return
      }
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
      touchStartTime = Date.now()
    }

    const onTouchEnd = (e: TouchEvent) => {
      const p = useGameStore.getState().phase
      if (p !== 'running') return

      const dx = e.changedTouches[0].clientX - touchStartX
      const dy = e.changedTouches[0].clientY - touchStartY
      const dt = Date.now() - touchStartTime

      if (dt > 300) return

      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)

      if (absDx > absDy && absDx > 30) {
        switchLane(dx > 0 ? 1 : -1)
      } else if (absDy > 30) {
        if (dy < 0) jump()
        else slide()
      }
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [switchLane, jump, slide, startGame])

  return null
}
