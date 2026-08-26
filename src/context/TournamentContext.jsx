import { createContext, useContext, useEffect, useReducer, useRef, useCallback } from 'react'
import { makeInitialState, makeDefaultChips } from '../logic/defaults.js'
import { moveItem, duplicateAt, removeAt, genId } from '../logic/structure.js'
import { playLevelChange, playWarning } from '../logic/sound.js'

const STORAGE_KEY = 'poker-tournament-clock:v1'

const TournamentContext = createContext(null)

// ------- Persistance -------

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return makeInitialState()
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== 1 || !parsed.structure) return makeInitialState()
    // Sécurise l'index si la structure a changé de taille.
    const maxIdx = Math.max(0, parsed.structure.levels.length - 1)
    if (parsed.clock.currentLevelIndex > maxIdx) parsed.clock.currentLevelIndex = maxIdx
    // Backfill des champs ajoutés après coup (compat. anciens états sauvegardés).
    const base = makeInitialState()
    return {
      ...parsed,
      chips: Array.isArray(parsed.chips) && parsed.chips.length ? parsed.chips : base.chips,
      settings: { ...base.settings, ...parsed.settings },
    }
  } catch {
    return makeInitialState()
  }
}

// ------- Helpers du reducer -------

function levelSeconds(structure, index) {
  const lvl = structure.levels[index]
  return (Number(lvl?.duration) || 0) * 60
}

/** Positionne le clock sur un niveau donné (avec bornes), timer arrêté. */
function gotoLevel(state, index) {
  const clamped = Math.max(0, Math.min(index, state.structure.levels.length - 1))
  return {
    ...state,
    clock: {
      ...state.clock,
      currentLevelIndex: clamped,
      timeRemaining: levelSeconds(state.structure, clamped),
      isRunning: false,
      endsAt: null,
    },
  }
}

// ------- Reducer -------

function reducer(state, action) {
  switch (action.type) {
    // --- Clock ---
    case 'START': {
      if (state.clock.isRunning) return state
      const endsAt = Date.now() + state.clock.timeRemaining * 1000
      return { ...state, clock: { ...state.clock, isRunning: true, endsAt } }
    }
    case 'PAUSE': {
      if (!state.clock.isRunning) return state
      const remaining = Math.max(0, (state.clock.endsAt - Date.now()) / 1000)
      return { ...state, clock: { ...state.clock, isRunning: false, endsAt: null, timeRemaining: remaining } }
    }
    case 'TOGGLE_RUN':
      return reducer(state, { type: state.clock.isRunning ? 'PAUSE' : 'START' })

    case 'TICK': {
      if (!state.clock.isRunning || state.clock.endsAt == null) return state
      const now = Date.now()
      let remaining = (state.clock.endsAt - now) / 1000
      if (remaining > 0) {
        return { ...state, clock: { ...state.clock, timeRemaining: remaining } }
      }
      // Temps écoulé : on passe au niveau suivant automatiquement.
      const nextIndex = state.clock.currentLevelIndex + 1
      if (nextIndex >= state.structure.levels.length) {
        // Dernier niveau terminé : on stoppe à 0.
        return {
          ...state,
          clock: { ...state.clock, timeRemaining: 0, isRunning: false, endsAt: null },
        }
      }
      // Report du dépassement (généralement < 1s) sur le niveau suivant.
      const overshoot = -remaining // secondes déjà écoulées sur le niveau suivant
      const nextDuration = levelSeconds(state.structure, nextIndex)
      const nextRemaining = Math.max(0, nextDuration - overshoot)
      return {
        ...state,
        clock: {
          ...state.clock,
          currentLevelIndex: nextIndex,
          timeRemaining: nextRemaining,
          endsAt: now + nextRemaining * 1000,
          isRunning: true,
        },
      }
    }
    case 'RESET_LEVEL':
      return {
        ...state,
        clock: {
          ...state.clock,
          timeRemaining: levelSeconds(state.structure, state.clock.currentLevelIndex),
          isRunning: false,
          endsAt: null,
        },
      }
    case 'NEXT_LEVEL':
      return gotoLevel(state, state.clock.currentLevelIndex + 1)
    case 'PREV_LEVEL':
      return gotoLevel(state, state.clock.currentLevelIndex - 1)
    case 'GOTO_LEVEL':
      return gotoLevel(state, action.index)

    // --- Structure (édition) ---
    case 'SET_STRUCTURE_NAME':
      return { ...state, structure: { ...state.structure, name: action.name } }

    case 'UPDATE_LEVEL': {
      const levels = state.structure.levels.map((l) =>
        l.id === action.id ? { ...l, ...action.patch } : l,
      )
      return { ...state, structure: { ...state.structure, levels } }
    }
    case 'ADD_LEVEL': {
      const levels = [...state.structure.levels, action.level]
      return { ...state, structure: { ...state.structure, levels } }
    }
    case 'INSERT_LEVEL_AFTER': {
      const idx = state.structure.levels.findIndex((l) => l.id === action.afterId)
      const levels = state.structure.levels.slice()
      levels.splice(idx + 1, 0, action.level)
      return { ...state, structure: { ...state.structure, levels } }
    }
    case 'MOVE_LEVEL': {
      const levels = moveItem(state.structure.levels, action.from, action.to)
      return withClockClamped({ ...state, structure: { ...state.structure, levels } })
    }
    case 'DUPLICATE_LEVEL': {
      const idx = state.structure.levels.findIndex((l) => l.id === action.id)
      const levels = duplicateAt(state.structure.levels, idx)
      return { ...state, structure: { ...state.structure, levels } }
    }
    case 'REMOVE_LEVEL': {
      const idx = state.structure.levels.findIndex((l) => l.id === action.id)
      if (state.structure.levels.length <= 1) return state
      const levels = removeAt(state.structure.levels, idx)
      return withClockClamped({ ...state, structure: { ...state.structure, levels } })
    }
    case 'REPLACE_STRUCTURE': {
      // Utilisé par import JSON / application d'un preset.
      const structure = {
        name: action.structure.name || 'Structure importée',
        levels: action.structure.levels.map((l) => ({ ...l, id: genId(l.type === 'break' ? 'brk' : 'lvl') })),
      }
      const next = { ...state, structure }
      return action.resetClock === false ? withClockClamped(next) : gotoLevel(next, 0)
    }

    // --- Presets ---
    case 'APPLY_PRESET': {
      const preset = state.presets.find((p) => p.id === action.id)
      if (!preset) return state
      return reducer(state, {
        type: 'REPLACE_STRUCTURE',
        structure: { name: preset.name, levels: preset.levels },
      })
    }
    case 'SAVE_AS_PRESET': {
      const preset = {
        id: genId('preset'),
        name: action.name || state.structure.name || 'Nouveau preset',
        levels: state.structure.levels.map((l) => ({ ...l })),
      }
      return { ...state, presets: [...state.presets, preset] }
    }
    case 'UPDATE_PRESET': {
      const presets = state.presets.map((p) =>
        p.id === action.id
          ? { ...p, name: state.structure.name || p.name, levels: state.structure.levels.map((l) => ({ ...l })) }
          : p,
      )
      return { ...state, presets }
    }
    case 'DELETE_PRESET':
      return { ...state, presets: state.presets.filter((p) => p.id !== action.id) }

    // --- Joueurs ---
    case 'SET_PLAYERS_FIELD': {
      const players = { ...state.players, [action.field]: action.value }
      // Si on change le nombre d'inscrits, on aligne aussi le prize.entries et remaining si non entamé.
      return { ...state, players }
    }
    case 'SET_STARTING_PLAYERS': {
      const count = Math.max(0, Number(action.value) || 0)
      const untouched = state.players.remaining === state.players.startingCount
      return {
        ...state,
        players: {
          ...state.players,
          startingCount: count,
          remaining: untouched ? count : Math.min(state.players.remaining, count),
        },
        prize: { ...state.prize, entries: count },
      }
    }
    case 'ELIMINATE_PLAYER':
      return {
        ...state,
        players: { ...state.players, remaining: Math.max(0, state.players.remaining - 1) },
      }
    case 'REVIVE_PLAYER':
      return {
        ...state,
        players: {
          ...state.players,
          remaining: Math.min(state.players.startingCount, state.players.remaining + 1),
        },
      }
    case 'SET_TOTAL_CHIPS_OVERRIDE':
      return { ...state, players: { ...state.players, totalChipsOverride: action.value } }

    // --- Prize pool ---
    case 'SET_PRIZE_FIELD':
      return { ...state, prize: { ...state.prize, [action.field]: action.value } }
    case 'SET_PAYOUT_PERCENTS':
      return { ...state, prize: { ...state.prize, payoutPercents: action.percents } }

    // --- Jetons ---
    case 'SET_CHIP_VALUE': {
      const chips = state.chips.map((c) => (c.id === action.id ? { ...c, value: action.value } : c))
      return { ...state, chips }
    }
    case 'RESET_CHIPS':
      return { ...state, chips: makeDefaultChips() }

    // --- Réglages ---
    case 'TOGGLE_SOUND':
      return { ...state, settings: { ...state.settings, soundEnabled: !state.settings.soundEnabled } }
    case 'TOGGLE_CHIPS':
      return { ...state, settings: { ...state.settings, showChips: !state.settings.showChips } }

    // --- Nouveau tournoi ---
    case 'NEW_TOURNAMENT': {
      // On garde la bibliothèque de presets, on repart d'un état propre.
      const fresh = makeInitialState()
      return { ...fresh, presets: state.presets, settings: state.settings, chips: state.chips }
    }
    case 'HARD_RESET':
      return makeInitialState()

    default:
      return state
  }
}

/** Garde l'index du clock dans les bornes après un changement de structure. */
function withClockClamped(state) {
  const maxIdx = Math.max(0, state.structure.levels.length - 1)
  if (state.clock.currentLevelIndex <= maxIdx) return state
  return gotoLevel(state, maxIdx)
}

// ------- Provider -------

export function TournamentProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  // Persistance continue dans localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* quota dépassé ou mode privé : on ignore silencieusement */
    }
  }, [state])

  // Moteur du timer : tick régulier tant que le clock tourne.
  useEffect(() => {
    if (!state.clock.isRunning) return
    const id = setInterval(() => dispatch({ type: 'TICK' }), 250)
    return () => clearInterval(id)
  }, [state.clock.isRunning])

  // Effets sonores — comparaison avec l'état précédent (hors reducer, qui reste pur).
  const prevIndexRef = useRef(state.clock.currentLevelIndex)
  const prevRemainingRef = useRef(state.clock.timeRemaining)
  const warnedRef = useRef(false)

  useEffect(() => {
    const soundOn = state.settings.soundEnabled
    const idx = state.clock.currentLevelIndex
    const remaining = state.clock.timeRemaining
    const prevIdx = prevIndexRef.current
    const prevRemaining = prevRemainingRef.current

    // Changement de niveau vers l'avant (auto-advance ou bouton "suivant").
    if (idx === prevIdx + 1) {
      warnedRef.current = false
      if (soundOn) playLevelChange()
    } else if (idx !== prevIdx) {
      warnedRef.current = false
    }

    // Dernière minute : on franchit le seuil des 60 secondes.
    if (
      state.clock.isRunning &&
      prevRemaining > 60 &&
      remaining <= 60 &&
      remaining > 0 &&
      !warnedRef.current
    ) {
      warnedRef.current = true
      if (soundOn) playWarning()
    }
    if (remaining > 60) warnedRef.current = false

    prevIndexRef.current = idx
    prevRemainingRef.current = remaining
  }, [state.clock.currentLevelIndex, state.clock.timeRemaining, state.clock.isRunning, state.settings.soundEnabled])

  const api = useCallback((action) => dispatch(action), [])

  return (
    <TournamentContext.Provider value={{ state, dispatch: api }}>
      {children}
    </TournamentContext.Provider>
  )
}

export function useTournament() {
  const ctx = useContext(TournamentContext)
  if (!ctx) throw new Error('useTournament doit être utilisé dans un TournamentProvider')
  return ctx
}
