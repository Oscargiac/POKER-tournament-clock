// État initial et presets de structures par défaut.

import { genId } from './structure.js'

/** Construit une liste de niveaux à partir d'une description compacte. */
function buildLevels(duration, blinds, breaks = {}) {
  // blinds : tableau de [sb, bb, ante]
  // breaks : { indexAprèsLequelInsérer: dureePause }
  const levels = []
  blinds.forEach(([sb, bb, ante], i) => {
    levels.push({
      id: genId(),
      type: 'blind',
      smallBlind: sb,
      bigBlind: bb,
      ante: ante || 0,
      duration,
    })
    if (breaks[i]) {
      levels.push({
        id: genId('brk'),
        type: 'break',
        label: 'Pause',
        duration: breaks[i],
        smallBlind: 0,
        bigBlind: 0,
        ante: 0,
      })
    }
  })
  return levels
}

const STANDARD_BLINDS = [
  [25, 50, 0],
  [50, 100, 0],
  [75, 150, 0],
  [100, 200, 25],
  [150, 300, 25],
  [200, 400, 50],
  [300, 600, 75],
  [400, 800, 100],
  [500, 1000, 100],
  [700, 1400, 200],
  [1000, 2000, 300],
  [1500, 3000, 400],
  [2000, 4000, 500],
  [3000, 6000, 1000],
  [5000, 10000, 1000],
]

/** Presets de structures livrés par défaut. */
export function makeDefaultPresets() {
  return [
    {
      id: genId('preset'),
      name: 'Turbo 15 min',
      levels: buildLevels(15, STANDARD_BLINDS, { 5: 10, 10: 10 }),
    },
    {
      id: genId('preset'),
      name: 'Standard 20 min',
      levels: buildLevels(20, STANDARD_BLINDS, { 4: 15, 9: 15 }),
    },
    {
      id: genId('preset'),
      name: 'Lent 30 min',
      levels: buildLevels(30, STANDARD_BLINDS, { 3: 15, 7: 20, 11: 15 }),
    },
  ]
}

export const DEFAULT_STARTING_STACK = 10000
export const DEFAULT_STARTING_PLAYERS = 8

/** Jetons par couleur (valeurs par défaut, modifiables). */
export function makeDefaultChips() {
  return [
    { id: 'noir', label: 'Noir', hex: '#15181f', value: 5000 },
    { id: 'rouge', label: 'Rouge', hex: '#e23b3b', value: 100 },
    { id: 'vert', label: 'Vert', hex: '#21c983', value: 500 },
    { id: 'bleu', label: 'Bleu', hex: '#2f80ed', value: 1000 },
    { id: 'blanc', label: 'Blanc', hex: '#f3f6fc', value: 25 },
  ]
}

/** État complet initial de l'application. */
export function makeInitialState() {
  const presets = makeDefaultPresets()
  const activeStructure = {
    name: presets[1].name,
    levels: presets[1].levels.map((l) => ({ ...l, id: genId(l.type === 'break' ? 'brk' : 'lvl') })),
  }
  const firstLevel = activeStructure.levels[0]

  return {
    version: 1,
    presets,
    structure: activeStructure,
    clock: {
      currentLevelIndex: 0,
      timeRemaining: (firstLevel?.duration || 20) * 60, // secondes
      isRunning: false,
      endsAt: null, // epoch ms si en cours — permet de survivre à un refresh
    },
    players: {
      startingCount: DEFAULT_STARTING_PLAYERS,
      remaining: DEFAULT_STARTING_PLAYERS,
      startingStack: DEFAULT_STARTING_STACK,
      totalChipsOverride: null, // si non-null, remplace le calcul automatique
    },
    prize: {
      currency: 'CHF',
      buyIn: 20,
      entries: DEFAULT_STARTING_PLAYERS,
      rebuys: 0,
      addOns: 0,
      addOnAmount: 20,
      payoutPercents: [50, 30, 20],
    },
    chips: makeDefaultChips(),
    settings: {
      soundEnabled: true,
      showChips: true,
    },
  }
}
