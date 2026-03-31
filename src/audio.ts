let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function initAudio() {
  getCtx()
}

type SoundType = 'coin' | 'jump' | 'slide' | 'hit' | 'powerup' | 'skyTransition'

export function playSound(type: SoundType) {
  try {
    const c = getCtx()
    const now = c.currentTime

    switch (type) {
      case 'coin': {
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(800, now)
        osc.frequency.linearRampToValueAtTime(1200, now + 0.1)
        gain.gain.setValueAtTime(0.15, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
        osc.connect(gain).connect(c.destination)
        osc.start(now)
        osc.stop(now + 0.15)
        // Second harmonic
        const osc2 = c.createOscillator()
        const gain2 = c.createGain()
        osc2.type = 'sine'
        osc2.frequency.setValueAtTime(1200, now + 0.05)
        osc2.frequency.linearRampToValueAtTime(1600, now + 0.12)
        gain2.gain.setValueAtTime(0.1, now + 0.05)
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
        osc2.connect(gain2).connect(c.destination)
        osc2.start(now + 0.05)
        osc2.stop(now + 0.18)
        break
      }
      case 'jump': {
        const bufferSize = c.sampleRate * 0.15
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
        }
        const source = c.createBufferSource()
        source.buffer = buffer
        const bandpass = c.createBiquadFilter()
        bandpass.type = 'bandpass'
        bandpass.frequency.setValueAtTime(2000, now)
        bandpass.frequency.linearRampToValueAtTime(4000, now + 0.1)
        bandpass.Q.value = 2
        const gain = c.createGain()
        gain.gain.setValueAtTime(0.2, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
        source.connect(bandpass).connect(gain).connect(c.destination)
        source.start(now)
        source.stop(now + 0.15)
        break
      }
      case 'slide': {
        const bufferSize = c.sampleRate * 0.2
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
        }
        const source = c.createBufferSource()
        source.buffer = buffer
        const lowpass = c.createBiquadFilter()
        lowpass.type = 'lowpass'
        lowpass.frequency.setValueAtTime(1500, now)
        lowpass.frequency.linearRampToValueAtTime(300, now + 0.2)
        const gain = c.createGain()
        gain.gain.setValueAtTime(0.15, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
        source.connect(lowpass).connect(gain).connect(c.destination)
        source.start(now)
        source.stop(now + 0.2)
        break
      }
      case 'hit': {
        const osc = c.createOscillator()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(150, now)
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.3)
        const gain = c.createGain()
        gain.gain.setValueAtTime(0.3, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
        osc.connect(gain).connect(c.destination)
        osc.start(now)
        osc.stop(now + 0.3)
        // Noise burst
        const bufferSize = c.sampleRate * 0.1
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
        }
        const source = c.createBufferSource()
        source.buffer = buffer
        const noiseGain = c.createGain()
        noiseGain.gain.setValueAtTime(0.2, now)
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
        source.connect(noiseGain).connect(c.destination)
        source.start(now)
        source.stop(now + 0.1)
        break
      }
      case 'powerup': {
        const notes = [523, 659, 784] // C5, E5, G5
        notes.forEach((freq, i) => {
          const osc = c.createOscillator()
          const gain = c.createGain()
          osc.type = 'sine'
          osc.frequency.value = freq
          const t = now + i * 0.08
          gain.gain.setValueAtTime(0, t)
          gain.gain.linearRampToValueAtTime(0.12, t + 0.02)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
          osc.connect(gain).connect(c.destination)
          osc.start(t)
          osc.stop(t + 0.25)
        })
        break
      }
      case 'skyTransition': {
        // Ethereal sweep
        const osc = c.createOscillator()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(200, now)
        osc.frequency.linearRampToValueAtTime(600, now + 1)
        const gain = c.createGain()
        gain.gain.setValueAtTime(0, now)
        gain.gain.linearRampToValueAtTime(0.1, now + 0.3)
        gain.gain.linearRampToValueAtTime(0, now + 1.5)
        osc.connect(gain).connect(c.destination)
        osc.start(now)
        osc.stop(now + 1.5)
        // Pad chord
        const padNotes = [261, 329, 392] // C4, E4, G4
        padNotes.forEach((freq) => {
          const o = c.createOscillator()
          const g = c.createGain()
          o.type = 'triangle'
          o.frequency.value = freq
          g.gain.setValueAtTime(0, now)
          g.gain.linearRampToValueAtTime(0.05, now + 0.5)
          g.gain.linearRampToValueAtTime(0, now + 2)
          o.connect(g).connect(c.destination)
          o.start(now)
          o.stop(now + 2)
        })
        break
      }
    }
  } catch {
    // Audio not available
  }
}
