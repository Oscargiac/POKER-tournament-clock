import { useState } from 'react'
import { useTournament } from '../context/TournamentContext.jsx'
import StructureEditor from './StructureEditor.jsx'
import PlayersPanel from './PlayersPanel.jsx'
import PrizePanel from './PrizePanel.jsx'
import { playTest, unlockAudio } from '../logic/sound.js'

const TABS = [
  { id: 'structure', label: 'Structure' },
  { id: 'players', label: 'Joueurs' },
  { id: 'prize', label: 'Prize pool' },
]

/** Barre latérale rétractable regroupant toute la configuration. */
export default function ControlPanel({ onClose, onNewTournament }) {
  const { state, dispatch } = useTournament()
  const [tab, setTab] = useState('structure')

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Panneau de contrôle</h2>
        <button className="btn ghost icon" onClick={onClose} title="Fermer (T)">
          ✕
        </button>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="panel-body">
        {tab === 'structure' && <StructureEditor />}
        {tab === 'players' && <PlayersPanel />}
        {tab === 'prize' && <PrizePanel />}

        <div className="panel-section" style={{ borderTop: '1px solid var(--border)', paddingTop: '18px' }}>
          <h3>Valeur des jetons</h3>
          {[...state.chips].sort((a, b) => b.value - a.value).map((chip) => (
            <div className="chip-edit-row" key={chip.id}>
              <span className="chip-disc" style={{ background: chip.hex }} />
              <span className="chip-edit-name">{chip.label}</span>
              <input
                type="number"
                min="0"
                value={chip.value}
                onChange={(e) => dispatch({ type: 'SET_CHIP_VALUE', id: chip.id, value: Number(e.target.value) })}
              />
            </div>
          ))}
          <div className="editor-toolbar" style={{ marginTop: '10px' }}>
            <button className="btn sm" onClick={() => dispatch({ type: 'TOGGLE_CHIPS' })}>
              {state.settings.showChips ? '🙈 Masquer sur l’écran' : '👁 Afficher sur l’écran'}
            </button>
            <button className="btn sm" onClick={() => dispatch({ type: 'RESET_CHIPS' })}>
              ↺ Valeurs par défaut
            </button>
          </div>
        </div>

        <div className="panel-section">
          <h3>Général</h3>
          <div className="stat-line" style={{ borderBottom: 'none' }}>
            <span className="k">Son (alertes & changements)</span>
            <button
              className={`btn sm ${state.settings.soundEnabled ? 'primary' : ''}`}
              onClick={() => {
                unlockAudio()
                if (!state.settings.soundEnabled) playTest()
                dispatch({ type: 'TOGGLE_SOUND' })
              }}
            >
              {state.settings.soundEnabled ? '🔊 Activé' : '🔇 Coupé'}
            </button>
          </div>
          <div className="editor-toolbar" style={{ marginTop: '14px' }}>
            <button className="btn sm" onClick={() => { unlockAudio(); playTest() }}>
              ♪ Tester le son
            </button>
            <button className="btn danger" onClick={onNewTournament}>
              ⟳ Nouveau tournoi
            </button>
          </div>
          <div className="hint" style={{ marginTop: '10px' }}>
            « Nouveau tournoi » remet le clock, les joueurs et le prize pool à zéro. Vos presets de
            structure sont conservés.
          </div>
        </div>
      </div>
    </aside>
  )
}
