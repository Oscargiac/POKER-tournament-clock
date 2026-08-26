import { useTournament } from '../context/TournamentContext.jsx'
import { selectMoneyStatus } from '../logic/selectors.js'
import { formatMoney } from '../logic/format.js'

const ORDINAL = (n) => (n === 1 ? '1er' : `${n}e`)

/** Bannière de statut « bulle / dans l'argent » affichée sur l'écran principal. */
export default function MoneyStatus() {
  const { state } = useTournament()
  const status = selectMoneyStatus(state)
  const cur = state.prize.currency

  if (status.phase === 'none') return null

  if (status.phase === 'pre') {
    return (
      <div className="money-status pre">
        <span className="ms-main">
          {status.paidPlaces} place{status.paidPlaces > 1 ? 's' : ''} payée{status.paidPlaces > 1 ? 's' : ''}
        </span>
        <span className="ms-sub">
          Bulle dans {status.toBubble} élimination{status.toBubble > 1 ? 's' : ''}
        </span>
      </div>
    )
  }

  if (status.phase === 'bubble') {
    return (
      <div className="money-status bubble">
        <span className="ms-icon">🫧</span>
        <span className="ms-main">BULLE !</span>
        <span className="ms-sub">La prochaine élimination fait entrer tout le monde dans l'argent</span>
      </div>
    )
  }

  if (status.phase === 'itm') {
    return (
      <div className="money-status itm">
        <span className="ms-icon">💰</span>
        <span className="ms-main">DANS L'ARGENT</span>
        <span className="ms-sub">
          Prochain éliminé = {ORDINAL(status.nextPlace)} · gagne <strong>{formatMoney(status.nextAmount, cur)}</strong>
        </span>
      </div>
    )
  }

  // winner
  return (
    <div className="money-status winner">
      <span className="ms-icon">🏆</span>
      <span className="ms-main">VAINQUEUR</span>
      <span className="ms-sub">
        Le·la dernier·ère joueur·euse remporte <strong>{formatMoney(status.amount, cur)}</strong>
      </span>
    </div>
  )
}
