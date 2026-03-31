import { useGameStore } from '../store'
import { COLORS } from '../constants'

const hudStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  pointerEvents: 'none',
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  color: 'white',
  textShadow: '1px 2px 4px rgba(0,0,0,0.5)',
  userSelect: 'none',
}

function PowerUpBar({ label, time, maxTime, color }: {
  label: string; time: number; maxTime: number; color: string
}) {
  if (time <= 0) return null
  const pct = (time / maxTime) * 100

  return (
    <div style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 13, fontWeight: 'bold', minWidth: 55 }}>{label}</span>
      <div style={{
        width: 90, height: 10, background: 'rgba(0,0,0,0.4)',
        borderRadius: 5, overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`, height: '100%', background: color,
          borderRadius: 5, transition: 'width 0.1s',
          boxShadow: `0 0 8px ${color}`,
        }} />
      </div>
      <span style={{ fontSize: 11 }}>{time.toFixed(1)}s</span>
    </div>
  )
}

export default function HUD() {
  const coins = useGameStore((s) => s.coins)
  const lives = useGameStore((s) => s.lives)
  const distance = useGameStore((s) => s.distance)
  const shield = useGameStore((s) => s.shield)
  const magnet = useGameStore((s) => s.magnet)
  const boost = useGameStore((s) => s.boost)
  const phase = useGameStore((s) => s.phase)

  if (phase !== 'running' && phase !== 'sky') return null

  return (
    <div style={hudStyle}>
      {/* Top left — coins */}
      <div style={{
        position: 'absolute', top: 20, left: 20,
        fontSize: 22, fontWeight: 'bold',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{ color: COLORS.coin, fontSize: 26 }}>&#9679;</span>
        <span>{coins}</span>
      </div>

      {/* Top center — lives */}
      <div style={{
        position: 'absolute', top: 20, left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 24, display: 'flex', gap: 6,
      }}>
        {Array.from({ length: 3 }).map((_, i) => (
          <span key={i} style={{
            color: i < lives ? '#FF4444' : '#555',
            filter: i < lives ? 'drop-shadow(0 0 4px #FF4444)' : 'none',
          }}>
            &#9829;
          </span>
        ))}
      </div>

      {/* Top right — distance */}
      <div style={{
        position: 'absolute', top: 20, right: 20,
        fontSize: 20, fontWeight: 'bold',
      }}>
        {Math.floor(distance)}m
      </div>

      {/* Sky phase indicator */}
      {phase === 'sky' && (
        <div style={{
          position: 'absolute', top: 60, left: '50%',
          transform: 'translateX(-50%)',
          fontSize: 16, color: '#E8F0FF',
          background: 'rgba(0,100,200,0.3)',
          padding: '4px 16px', borderRadius: 12,
        }}>
          SKY PHASE
        </div>
      )}

      {/* Bottom center — power-up bars */}
      <div style={{
        position: 'absolute', bottom: 30, left: '50%',
        transform: 'translateX(-50%)',
      }}>
        <PowerUpBar label="Shield" time={shield} maxTime={10} color={COLORS.shield} />
        <PowerUpBar label="Magnet" time={magnet} maxTime={8} color={COLORS.magnet} />
        <PowerUpBar label="Boost" time={boost} maxTime={5} color={COLORS.boost} />
      </div>
    </div>
  )
}
