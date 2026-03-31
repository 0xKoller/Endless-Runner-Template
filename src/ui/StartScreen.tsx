import { useGameStore } from '../store'
import { initAudio } from '../audio'

export default function StartScreen() {
  const phase = useGameStore((s) => s.phase)
  const startGame = useGameStore((s) => s.startGame)
  const highScore = useGameStore((s) => s.highScore)

  if (phase !== 'menu') return null

  const handleStart = () => {
    initAudio()
    startGame()
  }

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(180deg, rgba(74,144,217,0.8) 0%, rgba(135,206,235,0.6) 50%, rgba(176,212,241,0.4) 100%)',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      color: 'white',
      textShadow: '2px 3px 6px rgba(0,0,0,0.3)',
      userSelect: 'none',
    }}>
      <h1 style={{
        fontSize: 64, margin: 0, fontWeight: 900,
        letterSpacing: 2,
        background: 'linear-gradient(180deg, #FFD700, #FF6B35)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.3))',
      }}>
        SKY RUNNER
      </h1>

      <p style={{ fontSize: 18, marginTop: 10, opacity: 0.9 }}>
        A cartoon bird's endless adventure
      </p>

      <button
        onClick={handleStart}
        style={{
          marginTop: 40, padding: '16px 48px',
          fontSize: 22, fontWeight: 'bold',
          background: 'linear-gradient(180deg, #FF6B35, #E85520)',
          color: 'white', border: 'none',
          borderRadius: 50, cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(232,85,32,0.4)',
          transition: 'transform 0.15s, box-shadow 0.15s',
          textShadow: '1px 2px 3px rgba(0,0,0,0.3)',
          pointerEvents: 'auto',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)'
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(232,85,32,0.6)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.boxShadow = '0 4px 15px rgba(232,85,32,0.4)'
        }}
      >
        PLAY
      </button>

      <p style={{ fontSize: 13, marginTop: 25, opacity: 0.7 }}>
        Press SPACE or tap to start
      </p>

      <div style={{ marginTop: 30, fontSize: 13, opacity: 0.6, textAlign: 'center', lineHeight: 1.8 }}>
        <div>Arrow Keys / WASD to move</div>
        <div>Space / Up to jump &middot; Down to slide</div>
        <div>Swipe on mobile</div>
      </div>

      {highScore > 0 && (
        <p style={{ marginTop: 20, fontSize: 16, color: '#FFD700' }}>
          Best: {highScore}m
        </p>
      )}
    </div>
  )
}
