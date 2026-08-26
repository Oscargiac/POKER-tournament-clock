# 🃏 Tournament Clock — Poker maison

Un « tournament clock » web pour gérer vos tournois de poker maison : chronomètre plein écran
lisible de loin, structure de blinds configurable, suivi des joueurs et calcul du prize pool.
Pensé pour tourner sur une TV / un grand écran pendant la soirée, et pilotable en un coup d'œil.

Application 100 % front-end (React + Vite). **Aucun backend, aucune base de données** : tout l'état
est sauvegardé automatiquement dans le `localStorage` du navigateur, donc un rafraîchissement
accidentel de la page ne fait rien perdre — le chrono reprend exactement où il en était.

## 🚀 Lancer l'application

Prérequis : [Node.js](https://nodejs.org/) 18+.

```bash
cd tournament-clock
npm install
npm run dev
```

Vite ouvre automatiquement `http://localhost:5173`. Pour une version optimisée :

```bash
npm run build      # génère dist/
npm run preview    # sert le build de production
```

## 📺 Utilisation pendant une soirée

1. **Passez en plein écran** : bouton « ⛶ Plein écran » ou touche **F**. Le chrono devient
   énorme et lisible depuis le canapé.
2. **Ouvrez les réglages** : bouton « ⚙ Réglages » ou touche **T** (panneau latéral qui
   **n'interrompt jamais le chrono**).
3. **Configurez avant de lancer** :
   - **Onglet Structure** : choisissez un preset (Turbo / Standard / Lent), ou éditez les niveaux
     (SB / BB / ante / durée), ajoutez des pauses, réordonnez par glisser-déposer ou avec ▲ ▼.
   - **Onglet Joueurs** : nombre d'inscrits, tapis de départ.
   - **Onglet Prize pool** : buy-in, rebuys, add-ons et répartition des gains.
4. **Lancez le chrono** : bouton « ▶ Démarrer » ou **Espace**.
5. **Pendant le jeu** :
   - À chaque élimination, cliquez « ✕ Éliminer un joueur » (le compteur et le tapis moyen se
     mettent à jour tout seuls).
   - Le passage au niveau suivant est **automatique** à la fin du temps, avec alerte visuelle la
     dernière minute (fond ambré) et un son au changement de niveau.

### ⌨️ Raccourcis clavier

| Touche | Action |
|--------|--------|
| **Espace** | Démarrer / Pause |
| **→** | Niveau suivant |
| **←** | Niveau précédent |
| **F** | Plein écran |
| **T** | Ouvrir / fermer le panneau de réglages |

## ✨ Fonctionnalités

- **Structure configurable** : niveaux (SB/BB/ante/durée), pauses insérables partout, presets
  modifiables et sauvegardables, duplication / réordonnancement / suppression, **export & import
  JSON** pour réutiliser une structure d'une soirée à l'autre.
- **Chronomètre** : affichage plein écran (niveau, blinds, ante, décompte mm:ss), aperçu du niveau
  suivant, Start / Pause / Reset, niveau précédent / suivant manuels, alerte visuelle + sonore à la
  dernière minute et au changement de niveau, passage automatique au niveau suivant.
- **Suivi des joueurs** : joueurs inscrits, bouton d'élimination, compteur « restants » toujours
  visible, tapis moyen automatique, total de jetons calculé (inscrits × tapis) mais surchargeable
  manuellement pour les rebuys / add-ons.
- **Prize pool & payouts** : buy-in, rebuys, add-ons → prize pool automatique ; répartition des
  gains configurable avec presets (top 1/2/3/4) et montants en argent réel par place.
- **Persistance** : sauvegarde continue en `localStorage`, bouton « Nouveau tournoi » avec
  confirmation.

## 🗂️ Structure du projet

```
tournament-clock/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                    # point d'entrée React
    ├── App.jsx                     # layout + raccourcis clavier + modale "nouveau tournoi"
    ├── context/
    │   └── TournamentContext.jsx   # état global (reducer), moteur du timer, persistance localStorage
    ├── logic/                      # logique pure, sans React (testable isolément)
    │   ├── defaults.js             # état initial + presets de structures
    │   ├── structure.js            # manipulation des niveaux (move/duplicate/remove…)
    │   ├── prize.js                # calcul prize pool & répartition des gains
    │   ├── selectors.js            # valeurs dérivées (tapis moyen, prize pool…)
    │   ├── format.js               # formatage temps / jetons / argent
    │   └── sound.js                # bips & alertes via Web Audio API
    ├── hooks/
    │   └── useKeyboardShortcuts.js
    ├── components/
    │   ├── Clock.jsx               # chrono plein écran + transport
    │   ├── ControlPanel.jsx        # barre latérale à onglets
    │   ├── StructureEditor.jsx     # éditeur de structure + presets + JSON
    │   ├── PlayersPanel.jsx        # gestion des joueurs
    │   ├── PrizePanel.jsx          # prize pool & payouts
    │   └── Modal.jsx               # confirmation générique
    └── styles/
        └── index.css               # thème sombre, gros chiffres, responsive
```

La **logique du timer** (`context/`), la **gestion de structure** et la **gestion des joueurs /
prize pool** (`logic/` + composants dédiés) sont clairement séparées.

## 🔧 Notes techniques

- Le timer s'appuie sur un horodatage de fin (`endsAt`) plutôt qu'un simple décompte : il reste
  précis même si l'onglet est mis en arrière-plan, et **survit à un rafraîchissement** de page.
- Le son utilise la Web Audio API (aucun fichier audio à fournir). Les navigateurs exigent une
  interaction utilisateur avant de jouer du son : le premier clic sur Démarrer/Pause le débloque.
- Aucune dépendance hors React / Vite.
