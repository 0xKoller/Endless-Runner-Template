---
name: glb-character-import
description: Import and display a GLB 3D character model in this React Three Fiber game. Use when the user wants to replace or add a character model, swap a GLB file, or play animations from a GLB. Covers file placement, scaling, animation playback, and known pitfalls.
---

# GLB Character Import

## File Placement

Copy the GLB into `public/` so Vite serves it at root:
```bash
cp attached_assets/mymodel.glb public/{character}.glb
```
Reference it in code as `'/{character}.glb'` (absolute path from root).  
After swapping the file, **restart the workflow** — the GLTF loader caches the old file in memory and hot reload won't pick up a binary file change.

## Loading the Model

Use `useGLTF` from `@react-three/drei`. Always preload at module level:
```tsx
import { useGLTF } from '@react-three/drei'
useGLTF.preload('/{character}.glb')

const { scene, animations } = useGLTF('/{character}.glb')
```

## Scaling — Always Auto-Normalize

**Never hardcode a scale.** GLB files can be exported in meters, centimeters, or millimeters. Always measure the bounding box and scale to a known target height:

```tsx
const TARGET_HEIGHT = 1.6 // world units

const [normalizedScale, setNormalizedScale] = useState(1)
const [modelOffsetY, setModelOffsetY]       = useState(0)

useLayoutEffect(() => {
  if (!scene) return
  const box  = new THREE.Box3().setFromObject(scene)
  const size = new THREE.Vector3()
  box.getSize(size)
  if (size.y > 0) {
    const scale = TARGET_HEIGHT / size.y
    setNormalizedScale(scale)
    setModelOffsetY(-box.min.y * scale) // feet at y=0
  }
}, [scene])
```

Apply in JSX:
```tsx
<group scale={normalizedScale} position={[0, modelOffsetY, 0]}>
  <primitive object={scene} />
</group>
```

## Playing Animations

Check what animations exist before coding (inspect the GLB binary):
```bash
node --input-type=module <<'EOF'
import { readFileSync } from 'fs'
const buf = readFileSync('public/{character}.glb')
const jsonLen = buf.readUInt32LE(12)
const json = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'))
console.log('Animations:', json.animations?.length ?? 0)
json.animations?.forEach((a, i) => console.log(i, a.name, 'channels:', a.channels?.length))
EOF
```

Set up the mixer in a `useEffect`, advance it in `useFrame`:
```tsx
const mixerRef = useRef<THREE.AnimationMixer | null>(null)

useEffect(() => {
  if (!scene || animations.length === 0) return
  const mixer = new THREE.AnimationMixer(scene)
  mixerRef.current = mixer
  mixer.clipAction(animations[0]).play()
  return () => { mixer.stopAllAction(); mixerRef.current = null }
}, [scene, animations])

useFrame((_, delta) => {
  mixerRef.current?.update(delta)
  // ... rest of movement logic
})
```

## Orientation

The correct Y rotation depends on the model's export orientation. Try in this order:
- `[0, 0, 0]` — model faces +Z
- `[0, Math.PI / 2, 0]` — model faces +X → rotated to face +Z
- `[0, -Math.PI / 2, 0]` — model faces -X → rotated to face +Z  
- `[0, Math.PI, 0]` — model faces -Z (toward camera)

For a third-person runner (camera behind player), the player should face away from camera — test until back is visible.

## Known Pitfalls

| Problem | Cause | Fix |
|---|---|---|
| Character invisible | Scale wrong (model units unknown) | Use bounding box normalization |
| T-pose despite running GLB | Animation not played | Create `AnimationMixer` and call `mixer.update(delta)` each frame |
| `SkeletonUtils` import error | Named vs default export varies by Three.js version | Skip cloning entirely — use `scene` directly (only one character needed) |
| Old model still shows after file swap | GLTF cache | Restart the workflow, not just HMR |
| Model buried underground | Bounding box min.y not zeroed | Apply `modelOffsetY = -box.min.y * scale` |

## Project Files

- Character component: `src/components/Bird.tsx`
- Model file: `public/{character}.glb`
- Game constants (TARGET_HEIGHT reference): `src/constants.ts`
