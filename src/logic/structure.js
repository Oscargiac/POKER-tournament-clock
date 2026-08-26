// Logique de gestion de la structure de tournoi — pure, testable, sans React.

let idCounter = 0
/** Génère un identifiant unique (suffisamment robuste pour du localStorage local). */
export function genId(prefix = 'lvl') {
  idCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${idCounter}_${Math.random().toString(36).slice(2, 7)}`
}

/** Crée un niveau de blinds par défaut. */
export function createBlindLevel(overrides = {}) {
  return {
    id: genId(),
    type: 'blind',
    smallBlind: 25,
    bigBlind: 50,
    ante: 0,
    duration: 20, // minutes
    ...overrides,
  }
}

/** Crée un niveau de pause. */
export function createBreakLevel(overrides = {}) {
  return {
    id: genId('brk'),
    type: 'break',
    label: 'Pause',
    duration: 10, // minutes
    smallBlind: 0,
    bigBlind: 0,
    ante: 0,
    ...overrides,
  }
}

/** Déplace un élément d'un index à un autre (retourne un nouveau tableau). */
export function moveItem(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list
  const next = list.slice()
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** Duplique le niveau à l'index donné, en réattribuant un nouvel id. */
export function duplicateAt(list, index) {
  const item = list[index]
  if (!item) return list
  const copy = { ...item, id: genId(item.type === 'break' ? 'brk' : 'lvl') }
  const next = list.slice()
  next.splice(index + 1, 0, copy)
  return next
}

/** Supprime le niveau à l'index donné. */
export function removeAt(list, index) {
  const next = list.slice()
  next.splice(index, 1)
  return next
}

/** Numérote les niveaux de blinds (les pauses ne comptent pas). Retourne une map id -> numéro. */
export function computeBlindNumbers(levels) {
  const map = {}
  let n = 0
  for (const lvl of levels) {
    if (lvl.type === 'blind') {
      n += 1
      map[lvl.id] = n
    }
  }
  return map
}

/** Durée totale d'une structure en minutes. */
export function totalDurationMinutes(levels) {
  return levels.reduce((sum, l) => sum + (Number(l.duration) || 0), 0)
}
