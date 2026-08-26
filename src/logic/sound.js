// Génération de sons via la Web Audio API — aucun fichier externe requis.

let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null
    audioCtx = new AudioContextClass()
  }
  // Les navigateurs suspendent l'AudioContext tant qu'il n'y a pas d'interaction.
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

/** Doit être appelé sur une interaction utilisateur pour débloquer l'audio. */
export function unlockAudio() {
  getCtx()
}

function playTone(frequency, duration, { volume = 0.3, type = 'sine', startAt = 0 } = {}) {
  const ctx = getCtx()
  if (!ctx) return
  const t0 = ctx.currentTime + startAt
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  osc.connect(gain)
  gain.connect(ctx.destination)
  // Enveloppe pour éviter les clics.
  gain.gain.setValueAtTime(0, t0)
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.01)
  gain.gain.setValueAtTime(volume, t0 + duration - 0.05)
  gain.gain.linearRampToValueAtTime(0, t0 + duration)
  osc.start(t0)
  osc.stop(t0 + duration)
}

/** Bip court pour la dernière minute / avertissement. */
export function playWarning() {
  playTone(880, 0.18, { volume: 0.35, type: 'triangle' })
}

/** Séquence sonore montante au changement de niveau. */
export function playLevelChange() {
  playTone(523.25, 0.18, { startAt: 0, type: 'sine', volume: 0.35 })
  playTone(659.25, 0.18, { startAt: 0.18, type: 'sine', volume: 0.35 })
  playTone(783.99, 0.32, { startAt: 0.36, type: 'sine', volume: 0.35 })
}

/** Petit test sonore pour le réglage. */
export function playTest() {
  playTone(659.25, 0.25, { volume: 0.35, type: 'sine' })
}
