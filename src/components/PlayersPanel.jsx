import { useTournament } from '../context/TournamentContext.jsx'
import { selectTotalChips, selectAverageStack } from '../logic/selectors.js'
import { formatChips } from '../logic/format.js'

export default function PlayersPanel() {
  const { state, dispatch } = useTournament()
  const { players } = state
  const totalChips = selectTotalChips(state)
  const avgStack = selectAverageStack(state)
  const autoTotal = (Number(players.startingCount) || 0) * (Number(players.startingStack) || 0)
  const isOverridden = players.totalChipsOverride != null && players.totalChipsOverride !== ''

  return (
    <div>
      <div className="panel-section">
        <h3>Joueurs</h3>

        <div className="eliminate-block">
          <div className="remaining">
            {players.remaining}
            <small>en jeu / {players.startingCount}</small>
          </div>
          <div className="btns">
            <button className="btn sm" onClick={() => dispatch({ type: 'REVIVE_PLAYER' })} title="Annuler une élimination">
              +1
            </button>
            <button className="btn danger" onClick={() => dispatch({ type: 'ELIMINATE_PLAYER' })}>
              ✕ Éliminer un joueur
            </button>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Joueurs inscrits</label>
            <input
              type="number"
              min="0"
              value={players.startingCount}
              onChange={(e) => dispatch({ type: 'SET_STARTING_PLAYERS', value: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Tapis de départ (jetons)</label>
            <input
              type="number"
              min="0"
              value={players.startingStack}
              onChange={(e) => dispatch({ type: 'SET_PLAYERS_FIELD', field: 'startingStack', value: Number(e.target.value) })}
            />
          </div>
        </div>
      </div>

      <div className="panel-section">
        <h3>Jetons en jeu</h3>
        <div className="field">
          <label>Total de jetons en jeu {isOverridden ? '(manuel)' : '(auto)'}</label>
          <input
            type="number"
            min="0"
            value={isOverridden ? players.totalChipsOverride : autoTotal}
            onChange={(e) => dispatch({ type: 'SET_TOTAL_CHIPS_OVERRIDE', value: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </div>
        <div className="hint" style={{ marginBottom: '10px' }}>
          Calcul auto : {players.startingCount} × {formatChips(players.startingStack)} = {formatChips(autoTotal)}.
          Modifiez pour tenir compte des rebuys / add-ons.
          {isOverridden && (
            <>
              {' '}
              <button
                className="chip"
                style={{ marginTop: '8px' }}
                onClick={() => dispatch({ type: 'SET_TOTAL_CHIPS_OVERRIDE', value: null })}
              >
                ↺ Revenir au calcul auto
              </button>
            </>
          )}
        </div>

        <div className="stat-line">
          <span className="k">Total jetons</span>
          <span className="v">{formatChips(totalChips)}</span>
        </div>
        <div className="stat-line">
          <span className="k">Joueurs restants</span>
          <span className="v">{players.remaining}</span>
        </div>
        <div className="stat-line">
          <span className="k">Tapis moyen</span>
          <span className="v big">{formatChips(avgStack)}</span>
        </div>
      </div>
    </div>
  )
}
