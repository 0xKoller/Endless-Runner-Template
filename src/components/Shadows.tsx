import { ContactShadows } from '@react-three/drei'

export default function Shadows() {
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
