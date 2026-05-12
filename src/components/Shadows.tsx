import { ContactShadows } from '@react-three/drei'
import { QUALITY } from '../quality'

export default function Shadows() {
  if (!QUALITY.contactShadows) return null

  return (
    <ContactShadows
      position={[0, 0.01, 0]}
      opacity={0.4}
      scale={30}
      blur={2}
      far={10}
      resolution={256}
      color="#3a2a1a"
    />
  )
}
