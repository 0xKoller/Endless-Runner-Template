import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = `
varying vec3 vWorldPosition;
void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPos.xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
uniform float uTime;
uniform vec3 uSunPosition;

varying vec3 vWorldPosition;

// Simple hash-based noise
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float f = 0.0;
  f += 0.5 * noise(p); p *= 2.02;
  f += 0.25 * noise(p); p *= 2.03;
  f += 0.125 * noise(p);
  return f;
}

void main() {
  vec3 dir = normalize(vWorldPosition);
  float y = dir.y * 0.5 + 0.5; // 0 at horizon, 1 at top

  // Sky gradient
  vec3 topColor = vec3(0.29, 0.565, 0.851);    // #4A90D9
  vec3 midColor = vec3(0.529, 0.808, 0.922);    // #87CEEB
  vec3 horizonColor = vec3(0.878, 0.937, 0.965); // warm horizon

  vec3 skyColor = mix(horizonColor, midColor, smoothstep(0.0, 0.3, y));
  skyColor = mix(skyColor, topColor, smoothstep(0.3, 0.8, y));

  // Sun glow
  vec3 sunDir = normalize(uSunPosition);
  float sunDot = max(dot(dir, sunDir), 0.0);
  float sunGlow = pow(sunDot, 64.0);
  float sunHalo = pow(sunDot, 8.0) * 0.3;
  vec3 sunColor = vec3(1.0, 0.843, 0.0); // gold
  skyColor += sunColor * sunGlow * 1.5;
  skyColor += sunColor * sunHalo;

  // Wispy clouds
  if (y > 0.05) {
    vec2 cloudUV = dir.xz / (dir.y + 0.1) * 2.0;
    cloudUV += uTime * 0.02;
    float cloud = fbm(cloudUV * 1.5);
    cloud = smoothstep(0.35, 0.65, cloud);
    cloud *= smoothstep(0.05, 0.2, y) * smoothstep(0.9, 0.4, y);
    skyColor = mix(skyColor, vec3(1.0), cloud * 0.6);
  }

  // Below horizon — ground fog color
  if (y < 0.02) {
    vec3 fogColor = vec3(0.69, 0.831, 0.945); // #B0D4F1
    skyColor = mix(fogColor, skyColor, smoothstep(0.0, 0.02, y));
  }

  gl_FragColor = vec4(skyColor, 1.0);
}
`

export default function Sky() {
  const ref = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunPosition: { value: new THREE.Vector3(50, 80, -100) },
    }),
    []
  )

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.uniforms.uTime.value += delta
    }
  })

  return (
    <mesh scale={[500, 500, 500]}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        ref={ref}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  )
}
