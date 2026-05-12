import { useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { gameRuntime, RuntimePoolStats } from '../runtime/GameRuntime'
import { QUALITY } from '../quality'

interface PerfStats {
  fps: number
  calls: number
  triangles: number
  pools: RuntimePoolStats
}

const initialStats: PerfStats = {
  fps: 0,
  calls: 0,
  triangles: 0,
  pools: {
    obstacles: 0,
    coins: 0,
    powerUps: 0,
    particleBursts: 0,
  },
}

export default function PerfOverlay() {
  const { gl } = useThree()
  const [stats, setStats] = useState<PerfStats>(initialStats)
  const framesRef = useRef(0)
  const timeRef = useRef(0)

  useFrame((_, delta) => {
    if (!QUALITY.perfOverlay) return
    framesRef.current += 1
    timeRef.current += delta
    if (timeRef.current < 0.5) return

    setStats({
      fps: framesRef.current / timeRef.current,
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      pools: gameRuntime.getPoolStats(),
    })
    framesRef.current = 0
    timeRef.current = 0
  })

  if (!QUALITY.perfOverlay) return null

  return (
    <Html fullscreen style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 12,
          bottom: 12,
          padding: '8px 10px',
          borderRadius: 6,
          background: 'rgba(0, 0, 0, 0.62)',
          color: '#DFFFE0',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: 12,
          lineHeight: 1.45,
          whiteSpace: 'pre',
        }}
      >
        {`FPS ${stats.fps.toFixed(0)}
calls ${stats.calls}
tris ${stats.triangles}
obs ${stats.pools.obstacles}  coins ${stats.pools.coins}
power ${stats.pools.powerUps}  fx ${stats.pools.particleBursts}`}
      </div>
    </Html>
  )
}
