// Calculs du prize pool et de la répartition des gains — purs.

/** Presets de répartition des gains (pourcentages qui somment à 100). */
export const PAYOUT_PRESETS = {
  'top1': { label: 'Winner-takes-all', percents: [100] },
  'top2': { label: 'Top 2 (65 / 35)', percents: [65, 35] },
  'top3': { label: 'Top 3 (50 / 30 / 20)', percents: [50, 30, 20] },
  'top4': { label: 'Top 4 (40 / 30 / 20 / 10)', percents: [40, 30, 20, 10] },
}

/**
 * Calcule le prize pool total.
 * prize = { buyIn, entries, rebuys, addOns, addOnAmount }
 * - buyIn : montant d'une cave initiale
 * - entries : nombre d'inscrits (payant chacun un buy-in)
 * - rebuys : nombre de rebuys (chacun au prix du buy-in)
 * - addOns : nombre d'add-ons
 * - addOnAmount : prix d'un add-on
 */
export function computePrizePool(prize) {
  const buyIn = Number(prize.buyIn) || 0
  const entries = Number(prize.entries) || 0
  const rebuys = Number(prize.rebuys) || 0
  const addOns = Number(prize.addOns) || 0
  const addOnAmount = Number(prize.addOnAmount) || 0
  return buyIn * entries + buyIn * rebuys + addOnAmount * addOns
}

/**
 * Répartit le prize pool selon les pourcentages.
 * Retourne [{ place, percent, amount }]. Le dernier reçoit le reste
 * pour éviter les erreurs d'arrondi (la somme = prize pool exact).
 */
export function computePayouts(prizePool, percents) {
  const total = Number(prizePool) || 0
  const list = Array.isArray(percents) ? percents : []
  let distributed = 0
  return list.map((percent, i) => {
    let amount
    if (i === list.length - 1) {
      amount = Math.round((total - distributed) * 100) / 100
    } else {
      amount = Math.round(((total * (Number(percent) || 0)) / 100) * 100) / 100
      distributed += amount
    }
    return { place: i + 1, percent: Number(percent) || 0, amount }
  })
}

/** Somme des pourcentages (pour valider qu'on est bien à 100). */
export function sumPercents(percents) {
  return (percents || []).reduce((s, p) => s + (Number(p) || 0), 0)
}
