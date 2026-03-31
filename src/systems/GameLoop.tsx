import { useEffect, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../store'
import { initAudio } from '../audio'

export default function GameLoop() {
  // Tick the game state each frame — read from getState() to avoid re-renders
  useFrame((_, delta) => {
    const { phase, tick } = useGameStore.getState()
    if (phase === 'running' || phase === 'sky') {
      tick(delta)
    }
  })

  // Actions are stable references, safe to extract once
  const switchLane = useGameStore((s) => s.switchLane)
  const jump = useGameStore((s) => s.jump)
  const slide = useGameStore((s) => s.slide)
  const startGame = useGameStore((s) => s.startGame)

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

  // Touch input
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
      if (p !== 'running' && p !== 'sky') return

      const dx = e.changedTouches[0].clientX - touchStartX
      const dy = e.changedTouches[0].clientY - touchStartY
      const dt = Date.now() - touchStartTime

      if (dt > 300) return // ignore long touches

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
