import { useTournament } from '../context/TournamentContext.jsx'
import {
  selectCurrentLevel,
  selectNextLevel,
  selectBlindNumbers,
  selectTotalChips,
  selectAverageStack,
} from '../logic/selectors.js'
import { formatTime, formatBlinds, formatChips } from '../logic/format.js'
import { unlockAudio } from '../logic/sound.js'
import MoneyStatus from './MoneyStatus.jsx'

/** Affichage plein écran du niveau en cours + contrôles de transport. */
export default function Clock() {
  const { state, dispatch } = useTournament()
  const level = selectCurrentLevel(state)
  const next = selectNextLevel(state)
  const blindNumbers = selectBlindNumbers(state)
  const totalChips = selectTotalChips(state)
  const avgStack = selectAverageStack(state)
  const { isRunning, timeRemaining } = state.clock

  const isBreak = level?.type === 'break'
  const isLastMinute = isRunning && timeRemaining <= 60 && timeRemaining > 0 && !isBreak

  function toggle() {
    unlockAudio() // débloque l'audio dès la 1re interaction
    dispatch({ type: 'TOGGLE_RUN' })
  }

  function nextLevelLabel() {
    if (!next) return 'Fin du tournoi'
    if (next.type === 'break') return `Pause ${next.duration} min`
    const n = blindNumbers[next.id]
    return `Niv. ${n} — ${formatBlinds(next)}`
  }

  const stageClass = ['stage', isLastMinute && 'is-warning', isBreak && 'is-break'].filter(Boolean).join(' ')

  return (
    <div className={stageClass}>
      <div className="clock">
        {isBreak ? (
          <>
            <div className="level-badge break">Pause</div>
            <div className="time">{formatTime(timeRemaining)}</div>
            <div className="break-title">{level.label || 'Pause'}</div>
          </>
        ) : (
          <>
            <div className="level-badge">Niveau {blindNumbers[level?.id] ?? '—'}</div>
            <div className="time">{formatTime(timeRemaining)}</div>
            <div className="blinds">
              <div className="blinds-label">Small / Big Blind</div>
              <div className="blinds-value">
                {formatChips(level?.smallBlind)} / {formatChips(level?.bigBlind)}
              </div>
              {level?.ante > 0 && <div className="ante">Ante {formatChips(level.ante)}</div>}
            </div>
          </>
        )}
      </div>

      <div className="transport">
        <button className="btn" onClick={() => dispatch({ type: 'PREV_LEVEL' })} title="Niveau précédent (←)">
          ◀ Préc.
        </button>
        <button className={`btn play ${isRunning ? '' : 'primary'}`} onClick={toggle} title="Lecture / Pause (Espace)">
          {isRunning ? '⏸ Pause' : '▶ Démarrer'}
        </button>
        <button className="btn" onClick={() => dispatch({ type: 'RESET_LEVEL' })} title="Réinitialiser le niveau">
          ↺ Reset
        </button>
        <button className="btn" onClick={() => dispatch({ type: 'NEXT_LEVEL' })} title="Niveau suivant (→)">
          Suiv. ▶
        </button>
      </div>

      <MoneyStatus />

      <div className="infobar">
        <div className="info-card">
          <span className="label">Niveau suivant</span>
          <span className="value next">{nextLevelLabel()}</span>
        </div>
        <div className="info-card">
          <span className="label">Joueurs restants</span>
          <span className="value accent">
            {state.players.remaining} <small style={{ color: 'var(--text-faint)', fontSize: '0.5em' }}>/ {state.players.startingCount}</small>
          </span>
        </div>
        <div className="info-card">
          <span className="label">Tapis moyen</span>
          <span className="value">{formatChips(avgStack)}</span>
        </div>
        <div className="info-card">
          <span className="label">Jetons en jeu</span>
          <span className="value">{formatChips(totalChips)}</span>
        </div>
      </div>
    </div>
  )
}
