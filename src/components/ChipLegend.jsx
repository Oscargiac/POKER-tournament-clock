import { useTournament } from '../context/TournamentContext.jsx'
import { formatChips } from '../logic/format.js'

/** Petit encadré « valeur des jetons » affiché sur l'écran principal. */
export default function ChipLegend() {
  const { state } = useTournament()
  if (!state.settings.showChips) return null

  const chips = [...state.chips].sort((a, b) => b.value - a.value)

  return (
    <div className="chip-legend">
      <h4>Valeur des jetons</h4>
      <ul>
        {chips.map((chip) => (
          <li key={chip.id}>
            <span className="chip-disc" style={{ background: chip.hex }} />
            <span className="chip-name">{chip.label}</span>
            <span className="chip-val">{formatChips(chip.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
