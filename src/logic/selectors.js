// Sélecteurs dérivés purs — calculent des valeurs à partir de l'état.

import { computeBlindNumbers } from './structure.js'
import { computePrizePool, computePayouts } from './prize.js'

/** Total de jetons en jeu (override manuel prioritaire, sinon inscrits × tapis). */
export function selectTotalChips(state) {
  const { totalChipsOverride, startingCount, startingStack } = state.players
  if (totalChipsOverride != null && totalChipsOverride !== '') {
    return Number(totalChipsOverride) || 0
  }
  return (Number(startingCount) || 0) * (Number(startingStack) || 0)
}

/** Tapis moyen des joueurs restants. */
export function selectAverageStack(state) {
  const total = selectTotalChips(state)
  const remaining = Number(state.players.remaining) || 0
  if (remaining <= 0) return 0
  return Math.round(total / remaining)
}

export function selectCurrentLevel(state) {
  return state.structure.levels[state.clock.currentLevelIndex] || null
}

/** Prochain niveau (peut être une pause ou null si dernier). */
export function selectNextLevel(state) {
  return state.structure.levels[state.clock.currentLevelIndex + 1] || null
}

export function selectBlindNumbers(state) {
  return computeBlindNumbers(state.structure.levels)
}

export function selectPrizePool(state) {
  return computePrizePool(state.prize)
}

export function selectPayouts(state) {
  return computePayouts(selectPrizePool(state), state.prize.payoutPercents)
}

/**
 * Statut « places payées » (bulle / ITM) selon les joueurs restants et le
 * nombre de places payées.
 * phases :
 *  - 'none'   : pas de payout défini ou tournoi vide
 *  - 'pre'    : encore plusieurs joueurs avant la bulle
 *  - 'bubble' : sur la bulle (la prochaine élimination fait entrer dans l'argent)
 *  - 'itm'    : dans l'argent (le prochain éliminé gagne une place payée)
 *  - 'winner' : il ne reste qu'un joueur (le vainqueur)
 */
export function selectMoneyStatus(state) {
  const paidPlaces = (state.prize.payoutPercents || []).length
  const remaining = Number(state.players.remaining) || 0
  const payouts = selectPayouts(state)

  if (paidPlaces === 0 || remaining <= 0) return { phase: 'none' }
  if (remaining === 1) {
    return { phase: 'winner', place: 1, amount: payouts[0]?.amount ?? 0 }
  }
  if (remaining <= paidPlaces) {
    // Dans l'argent : le prochain éliminé finit à la place « remaining ».
    const p = payouts[remaining - 1]
    return { phase: 'itm', nextPlace: remaining, nextAmount: p?.amount ?? 0, remaining, paidPlaces }
  }
  if (remaining === paidPlaces + 1) {
    return { phase: 'bubble', paidPlaces }
  }
  return { phase: 'pre', toBubble: remaining - (paidPlaces + 1), paidPlaces }
}
