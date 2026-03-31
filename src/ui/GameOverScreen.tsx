import { useGameStore } from '../store'
import { initAudio } from '../audio'

export default function GameOverScreen() {
  const phase = useGameStore((s) => s.phase)
  const distance = useGameStore((s) => s.distance)
  const coins = useGameStore((s) => s.coins)
  const highScore = useGameStore((s) => s.highScore)
  const startGame = useGameStore((s) => s.startGame)

  if (phase !== 'gameover') return null

  const score = Math.floor(distance)
  const isNewBest = score >= highScore

  const handleRestart = () => {
    initAudio()
    startGame()
  }

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.55)',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      color: 'white',
      textShadow: '1px 2px 4px rgba(0,0,0,0.5)',
      userSelect: 'none',
    }}>
      <h2 style={{
        fontSize: 48, margin: 0, fontWeight: 800,
        color: '#FF6B35',
      }}>
        GAME OVER
      </h2>

      <div style={{
        marginTop: 30, fontSize: 18, lineHeight: 2,
        textAlign: 'center',
      }}>
        <div>Distance: <strong>{score}m</strong></div>
        <div>Coins: <strong style={{ color: '#FFD700' }}>{coins}</strong></div>
        {isNewBest && (
          <div style={{ color: '#FFD700', fontSize: 22, fontWeight: 'bold', marginTop: 8 }}>
            NEW BEST!
          </div>
        )}
        <div style={{ opacity: 0.6, fontSize: 14, marginTop: 4 }}>
          Best: {highScore}m
        </div>
      </div>

      <button
        onClick={handleRestart}
        style={{
          marginTop: 35, padding: '14px 44px',
          fontSize: 20, fontWeight: 'bold',
          background: 'linear-gradient(180deg, #FF6B35, #E85520)',
          color: 'white', border: 'none',
          borderRadius: 50, cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(232,85,32,0.4)',
          transition: 'transform 0.15s',
          pointerEvents: 'auto',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        PLAY AGAIN
      </button>

      <p style={{ fontSize: 13, marginTop: 15, opacity: 0.6 }}>
        Press SPACE to restart
      </p>
    </div>
  )
}
