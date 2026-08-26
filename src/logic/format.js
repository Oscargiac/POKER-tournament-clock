// Fonctions de formatage pures — aucune dépendance à React.

/** Formate un nombre de secondes en mm:ss (ou h:mm:ss au-delà d'une heure). */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`
  return `${pad(minutes)}:${pad(seconds)}`
}

/** Formate un nombre de jetons avec des séparateurs de milliers (espaces). */
export function formatChips(value) {
  const n = Number(value) || 0
  return n.toLocaleString('fr-CH').replace(/ | /g, ' ')
}

/** Formate un montant en argent réel. */
export function formatMoney(value, currency = 'CHF') {
  const n = Number(value) || 0
  const rounded = Math.round(n * 100) / 100
  const str = Number.isInteger(rounded)
    ? rounded.toLocaleString('fr-CH')
    : rounded.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${str.replace(/ | /g, ' ')} ${currency}`
}

/** Formate les blinds d'un niveau : "100 / 200" ou "100 / 200 (ante 25)". */
export function formatBlinds(level) {
  if (!level || level.type === 'break') return '—'
  const base = `${formatChips(level.smallBlind)} / ${formatChips(level.bigBlind)}`
  if (level.ante && Number(level.ante) > 0) {
    return `${base}  •  ante ${formatChips(level.ante)}`
  }
  return base
}
