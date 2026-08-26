import { useCallback, useState } from 'react'
import { useTournament } from './context/TournamentContext.jsx'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js'
import Clock from './components/Clock.jsx'
import ChipLegend from './components/ChipLegend.jsx'
import ControlPanel from './components/ControlPanel.jsx'
import Modal from './components/Modal.jsx'
import { unlockAudio } from './logic/sound.js'

export default function App() {
  const { state, dispatch } = useTournament()
  const [panelOpen, setPanelOpen] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.()
    }
  }, [])

  useKeyboardShortcuts({
    onToggleRun: () => {
      unlockAudio()
      dispatch({ type: 'TOGGLE_RUN' })
    },
    onNext: () => dispatch({ type: 'NEXT_LEVEL' }),
    onPrev: () => dispatch({ type: 'PREV_LEVEL' }),
    onFullscreen: toggleFullscreen,
    onTogglePanel: () => setPanelOpen((v) => !v),
  })

  return (
    <div className="app">
      <div className="stage-wrap" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div className="topbar">
          <div className="brand">
            <span className="dot" />
            Tournament Clock
            <span className="struct-name">· {state.structure.name}</span>
          </div>
          <div className="topbar-right">
            <button
              className={`btn ghost sm ${state.settings.showChips ? '' : 'off'}`}
              onClick={() => dispatch({ type: 'TOGGLE_CHIPS' })}
              title="Afficher / masquer la valeur des jetons"
            >
              🪙 Jetons
            </button>
            <button className="btn ghost sm" onClick={toggleFullscreen} title="Plein écran (F)">
              ⛶ Plein écran
            </button>
            <button className="btn sm" onClick={() => setPanelOpen((v) => !v)} title="Panneau (T)">
              ⚙ {panelOpen ? 'Masquer' : 'Réglages'}
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <ChipLegend />
          <Clock />
        </div>
      </div>

      {panelOpen && (
        <ControlPanel
          onClose={() => setPanelOpen(false)}
          onNewTournament={() => setConfirmNew(true)}
        />
      )}

      {confirmNew && (
        <Modal
          title="Nouveau tournoi ?"
          confirmLabel="Oui, tout réinitialiser"
          danger
          onConfirm={() => {
            dispatch({ type: 'NEW_TOURNAMENT' })
            setConfirmNew(false)
          }}
          onCancel={() => setConfirmNew(false)}
        >
          Cela remet à zéro le chronomètre (retour au niveau 1), le nombre de joueurs restants et le
          prize pool. Vos presets de structure sont conservés. Cette action est irréversible.
        </Modal>
      )}
    </div>
  )
}
