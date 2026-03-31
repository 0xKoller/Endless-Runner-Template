import Game from './components/Game'
import HUD from './ui/HUD'
import StartScreen from './ui/StartScreen'
import GameOverScreen from './ui/GameOverScreen'

export default function App() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Game />
      <HUD />
      <StartScreen />
      <GameOverScreen />
    </div>
  )
}
