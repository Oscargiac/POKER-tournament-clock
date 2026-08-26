import { useTournament } from '../context/TournamentContext.jsx'
import { selectPrizePool, selectPayouts } from '../logic/selectors.js'
import { PAYOUT_PRESETS, sumPercents } from '../logic/prize.js'
import { formatMoney } from '../logic/format.js'

export default function PrizePanel() {
  const { state, dispatch } = useTournament()
  const { prize } = state
  const prizePool = selectPrizePool(state)
  const payouts = selectPayouts(state)
  const pctTotal = sumPercents(prize.payoutPercents)
  const cur = prize.currency

  const setField = (field) => (e) => dispatch({ type: 'SET_PRIZE_FIELD', field, value: e.target.value === '' ? '' : Number(e.target.value) })

  function setPercent(i, value) {
    const percents = prize.payoutPercents.slice()
    percents[i] = value === '' ? 0 : Number(value)
    dispatch({ type: 'SET_PAYOUT_PERCENTS', percents })
  }

  return (
    <div>
      <div className="panel-section">
        <h3>Buy-in & entrées</h3>
        <div className="field-row">
          <div className="field">
            <label>Buy-in ({cur})</label>
            <input type="number" min="0" value={prize.buyIn} onChange={setField('buyIn')} />
          </div>
          <div className="field">
            <label>Nombre d'entrées</label>
            <input type="number" min="0" value={prize.entries} onChange={setField('entries')} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Rebuys (nombre)</label>
            <input type="number" min="0" value={prize.rebuys} onChange={setField('rebuys')} />
          </div>
          <div className="field">
            <label>Add-ons (nombre)</label>
            <input type="number" min="0" value={prize.addOns} onChange={setField('addOns')} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Prix d'un add-on ({cur})</label>
            <input type="number" min="0" value={prize.addOnAmount} onChange={setField('addOnAmount')} />
          </div>
          <div className="field">
            <label>Devise</label>
            <input
              type="text"
              value={prize.currency}
              onChange={(e) => dispatch({ type: 'SET_PRIZE_FIELD', field: 'currency', value: e.target.value })}
            />
          </div>
        </div>

        <div className="stat-line">
          <span className="k">Prize pool total</span>
          <span className="v big">{formatMoney(prizePool, cur)}</span>
        </div>
      </div>

      <div className="panel-section">
        <h3>Répartition des gains</h3>
        <div className="chip-row">
          {Object.entries(PAYOUT_PRESETS).map(([key, preset]) => {
            const active = JSON.stringify(prize.payoutPercents) === JSON.stringify(preset.percents)
            return (
              <button
                key={key}
                className={`chip ${active ? 'active' : ''}`}
                onClick={() => dispatch({ type: 'SET_PAYOUT_PERCENTS', percents: preset.percents.slice() })}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <table className="payout-table">
          <thead>
            <tr>
              <th>Place</th>
              <th>%</th>
              <th style={{ textAlign: 'right' }}>Gain</th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((p, i) => (
              <tr key={i}>
                <td className="place">{p.place}{['er', 'e', 'e', 'e'][i] || 'e'}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={prize.payoutPercents[i]}
                    onChange={(e) => setPercent(i, e.target.value)}
                  />
                </td>
                <td className="amount">{formatMoney(p.amount, cur)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {Math.round(pctTotal) === 100 ? (
          <div className="pct-ok">✓ Total = 100 %</div>
        ) : (
          <div className="pct-warn">⚠ Total des pourcentages = {pctTotal} % (devrait faire 100 %)</div>
        )}

        <div className="editor-toolbar" style={{ marginTop: '12px' }}>
          <button
            className="btn sm"
            onClick={() =>
              dispatch({ type: 'SET_PAYOUT_PERCENTS', percents: [...prize.payoutPercents, 0] })
            }
          >
            + Place payée
          </button>
          <button
            className="btn sm"
            disabled={prize.payoutPercents.length <= 1}
            onClick={() =>
              dispatch({ type: 'SET_PAYOUT_PERCENTS', percents: prize.payoutPercents.slice(0, -1) })
            }
          >
            − Retirer une place
          </button>
        </div>
      </div>
    </div>
  )
}
