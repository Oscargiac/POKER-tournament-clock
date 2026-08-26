import { useEffect } from 'react'

/**
 * Raccourcis clavier globaux.
 * - Espace : lecture / pause
 * - Flèche droite : niveau suivant
 * - Flèche gauche : niveau précédent
 * - f : plein écran
 * - t : ouvrir / fermer le panneau de réglages
 * Les frappes dans un champ de saisie sont ignorées.
 */
export function useKeyboardShortcuts({ onToggleRun, onNext, onPrev, onFullscreen, onTogglePanel }) {
  useEffect(() => {
    function isTyping(el) {
      if (!el) return false
      const tag = el.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
    }

    function handler(e) {
      if (isTyping(document.activeElement)) return
      switch (e.key) {
        case ' ':
        case 'Spacebar':
          e.preventDefault()
          onToggleRun?.()
          break
        case 'ArrowRight':
          e.preventDefault()
          onNext?.()
          break
        case 'ArrowLeft':
          e.preventDefault()
          onPrev?.()
          break
        case 'f':
        case 'F':
          onFullscreen?.()
          break
        case 't':
        case 'T':
          onTogglePanel?.()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onToggleRun, onNext, onPrev, onFullscreen])
}
