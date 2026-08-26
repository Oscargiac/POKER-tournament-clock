import { useRef, useState } from 'react'
import { useTournament } from '../context/TournamentContext.jsx'
import { selectBlindNumbers } from '../logic/selectors.js'
import { createBlindLevel, createBreakLevel, totalDurationMinutes } from '../logic/structure.js'

function numOr(value, fallback = 0) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

/** Une ligne de niveau éditable. */
function LevelRow({ level, index, number, isCurrent, total, dispatch, onDragStart, onDragOver, onDrop }) {
  const isBreak = level.type === 'break'
  const patch = (field) => (e) =>
    dispatch({ type: 'UPDATE_LEVEL', id: level.id, patch: { [field]: numOr(e.target.value) } })

  return (
    <div
      className={`level-row ${isBreak ? 'break' : ''} ${isCurrent ? 'current' : ''}`}
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(index) }}
      onDrop={() => onDrop(index)}
    >
      <div className="num">{isBreak ? '☕' : number}</div>

      {isBreak ? (
        <div className="fields break-fields">
          <div className="mini">
            <span>Libellé</span>
            <input
              type="text"
              value={level.label ?? 'Pause'}
              onChange={(e) => dispatch({ type: 'UPDATE_LEVEL', id: level.id, patch: { label: e.target.value } })}
            />
          </div>
          <div className="mini">
            <span>Durée (min)</span>
            <input type="number" min="0" value={level.duration} onChange={patch('duration')} />
          </div>
        </div>
      ) : (
        <div className="fields">
          <div className="mini">
            <span>SB</span>
            <input type="number" min="0" value={level.smallBlind} onChange={patch('smallBlind')} />
          </div>
          <div className="mini">
            <span>BB</span>
            <input type="number" min="0" value={level.bigBlind} onChange={patch('bigBlind')} />
          </div>
          <div className="mini">
            <span>Ante</span>
            <input type="number" min="0" value={level.ante} onChange={patch('ante')} />
          </div>
          <div className="mini">
            <span>Min</span>
            <input type="number" min="0" value={level.duration} onChange={patch('duration')} />
          </div>
        </div>
      )}

      <div className="level-actions">
        <div style={{ display: 'flex', gap: '3px' }}>
          <button
            title="Monter"
            disabled={index === 0}
            onClick={() => dispatch({ type: 'MOVE_LEVEL', from: index, to: index - 1 })}
          >
            ▲
          </button>
          <button
            title="Descendre"
            disabled={index === total - 1}
            onClick={() => dispatch({ type: 'MOVE_LEVEL', from: index, to: index + 1 })}
          >
            ▼
          </button>
        </div>
        <div style={{ display: 'flex', gap: '3px' }}>
          <button title="Dupliquer" onClick={() => dispatch({ type: 'DUPLICATE_LEVEL', id: level.id })}>
            ⧉
          </button>
          <button className="del" title="Supprimer" onClick={() => dispatch({ type: 'REMOVE_LEVEL', id: level.id })}>
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}

export default function StructureEditor() {
  const { state, dispatch } = useTournament()
  const { structure, presets } = state
  const numbers = selectBlindNumbers(state)
  const fileRef = useRef(null)
  const dragFrom = useRef(null)
  const [importError, setImportError] = useState('')

  const totalMin = totalDurationMinutes(structure.levels)

  function handleDragStart(i) {
    dragFrom.current = i
  }
  function handleDragOver() {}
  function handleDrop(i) {
    if (dragFrom.current != null && dragFrom.current !== i) {
      dispatch({ type: 'MOVE_LEVEL', from: dragFrom.current, to: i })
    }
    dragFrom.current = null
  }

  function addBlind() {
    // Reprend les blinds du dernier niveau de blinds en les doublant, pour aller vite.
    const lastBlind = [...structure.levels].reverse().find((l) => l.type === 'blind')
    const level = lastBlind
      ? createBlindLevel({
          smallBlind: lastBlind.smallBlind * 2,
          bigBlind: lastBlind.bigBlind * 2,
          ante: lastBlind.ante,
          duration: lastBlind.duration,
        })
      : createBlindLevel()
    dispatch({ type: 'ADD_LEVEL', level })
  }

  function exportJson() {
    const data = { name: structure.name, levels: structure.levels.map(({ id, ...rest }) => rest) }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${structure.name.replace(/\s+/g, '-').toLowerCase() || 'structure'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function importJson(e) {
    setImportError('')
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (!parsed || !Array.isArray(parsed.levels) || parsed.levels.length === 0) {
          throw new Error('Format invalide : "levels" manquant ou vide.')
        }
        dispatch({ type: 'REPLACE_STRUCTURE', structure: parsed })
      } catch (err) {
        setImportError(err.message || 'Fichier JSON illisible.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div>
      <div className="panel-section">
        <h3>Preset</h3>
        <div className="field">
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) dispatch({ type: 'APPLY_PRESET', id: e.target.value })
            }}
          >
            <option value="">Charger un preset…</option>
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.levels.length} niv.)
              </option>
            ))}
          </select>
        </div>
        <div className="editor-toolbar">
          <button className="btn sm" onClick={() => dispatch({ type: 'SAVE_AS_PRESET', name: structure.name })}>
            + Sauver comme preset
          </button>
          <select
            className="btn sm"
            value=""
            style={{ width: 'auto' }}
            onChange={(e) => {
              if (e.target.value) dispatch({ type: 'UPDATE_PRESET', id: e.target.value })
              e.target.value = ''
            }}
          >
            <option value="">Écraser un preset…</option>
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            className="btn sm"
            value=""
            style={{ width: 'auto' }}
            onChange={(e) => {
              if (e.target.value) dispatch({ type: 'DELETE_PRESET', id: e.target.value })
              e.target.value = ''
            }}
          >
            <option value="">Supprimer un preset…</option>
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="panel-section">
        <h3>Structure courante</h3>
        <div className="field">
          <label>Nom de la structure</label>
          <input
            type="text"
            value={structure.name}
            onChange={(e) => dispatch({ type: 'SET_STRUCTURE_NAME', name: e.target.value })}
          />
        </div>
        <div className="hint" style={{ marginBottom: '12px' }}>
          {structure.levels.filter((l) => l.type === 'blind').length} niveaux ·{' '}
          {structure.levels.filter((l) => l.type === 'break').length} pause(s) · durée totale ≈{' '}
          {Math.floor(totalMin / 60)}h{String(totalMin % 60).padStart(2, '0')}
        </div>

        <div className="editor-toolbar">
          <button className="btn sm primary" onClick={addBlind}>
            + Niveau
          </button>
          <button className="btn sm" onClick={() => dispatch({ type: 'ADD_LEVEL', level: createBreakLevel() })}>
            + Pause
          </button>
        </div>

        {structure.levels.map((level, i) => (
          <LevelRow
            key={level.id}
            level={level}
            index={i}
            number={numbers[level.id]}
            isCurrent={i === state.clock.currentLevelIndex}
            total={structure.levels.length}
            dispatch={dispatch}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        ))}
      </div>

      <div className="panel-section">
        <h3>Import / Export</h3>
        <div className="editor-toolbar">
          <button className="btn sm" onClick={exportJson}>
            ⭳ Exporter JSON
          </button>
          <button className="btn sm" onClick={() => fileRef.current?.click()}>
            ⭱ Importer JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={importJson} style={{ display: 'none' }} />
        </div>
        {importError && <div className="pct-warn">{importError}</div>}
        <div className="hint">Astuce : glissez-déposez une ligne pour la réordonner, ou utilisez ▲ ▼.</div>
      </div>
    </div>
  )
}
