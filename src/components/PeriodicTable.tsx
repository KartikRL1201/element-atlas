import { memo } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { categories, elements, tablePosition } from '../data/elements'
import type { Category, Element } from '../data/elements'
import type { Theme } from '../hooks/usePreferences'

interface Props {
  selected: Element
  onSelect: (element: Element) => void
  query: string
  category: Category | null
  theme: Theme
}

export function matchesElement(element: Element, query: string, category: Category | null) {
  const term = query.trim().toLowerCase()
  return (!category || category === element.category) && (!term || element.name.toLowerCase().includes(term)
    || element.symbol.toLowerCase().includes(term) || String(element.number) === term)
}

function PeriodicTable({ selected, onSelect, query, category, theme }: Props) {
  function navigate(event: KeyboardEvent<HTMLButtonElement>, current: Element) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const position = tablePosition(current)
    let target: Element | undefined
    const visible = elements.filter((element) => matchesElement(element, query, category))
    if (event.key === 'Home') target = visible[0]
    else if (event.key === 'End') target = visible.at(-1)
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const ordered = [...visible].sort((a, b) => {
        const aPos = tablePosition(a), bPos = tablePosition(b)
        return aPos.row - bPos.row || aPos.column - bPos.column
      })
      const index = ordered.findIndex((element) => element.number === current.number)
      target = ordered[index + (event.key === 'ArrowRight' ? 1 : -1)]
    } else {
      const direction = event.key === 'ArrowDown' ? 1 : -1
      target = visible.filter((element) => {
        const p = tablePosition(element)
        return p.column === position.column && (p.row - position.row) * direction > 0
      }).sort((a, b) => Math.abs(tablePosition(a).row - position.row) - Math.abs(tablePosition(b).row - position.row))[0]
    }
    if (target) {
      onSelect(target)
      document.getElementById(`element-${target.number}`)?.focus({ preventScroll: true })
      document.getElementById(`element-${target.number}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }

  return (
    <div className="table-scroll" aria-label="Periodic table of the elements">
      <div className="periodic-grid">
        {Array.from({ length: 18 }, (_, i) => (
          <span className="group-label" key={`group-${i}`} style={{ gridColumn: i + 1, gridRow: 1 }}>{String(i + 1).padStart(2, '0')}</span>
        ))}
        <div className="table-open-space" style={{ gridColumn: '3 / 13', gridRow: '2 / 4' }}>
          <span className="table-open-line" />
          <span>Small things.<br /><strong>Infinite possibilities.</strong></span>
          <span className="table-open-caption">THE BUILDING BLOCKS<br />OF EVERYTHING</span>
        </div>
        {elements.map((element) => {
          const position = tablePosition(element)
          const matches = matchesElement(element, query, category)
          const active = selected.number === element.number
          return (
            <button key={element.number} id={`element-${element.number}`}
              className={`element-cell${active ? ' selected' : ''}${matches ? '' : ' dimmed'}`}
              style={{ gridColumn: position.column, gridRow: position.row + 1, '--cell-color': theme === 'light' ? categories[element.category].lightColor : categories[element.category].color } as CSSProperties}
              onClick={() => onSelect(element)} onKeyDown={(event) => navigate(event, element)}
              aria-label={`${element.number}, ${element.name}, ${element.symbol}`}
              aria-pressed={active} title={`${element.name} · ${element.mass}`}>
              <span className="cell-number">{element.number}</span>
              <span className="cell-symbol">{element.symbol}</span>
              <span className="cell-name">{element.name}</span>
            </button>
          )
        })}
        <div className="series-placeholder" style={{ gridColumn: 3, gridRow: 7 }}><span>57–71</span><span>La–Lu</span></div>
        <div className="series-placeholder" style={{ gridColumn: 3, gridRow: 8 }}><span>89–103</span><span>Ac–Lr</span></div>
        <span className="series-label" style={{ gridColumn: '1 / 3', gridRow: 10 }}>LANTHANIDES <span>↳</span></span>
        <span className="series-label" style={{ gridColumn: '1 / 3', gridRow: 11 }}>ACTINIDES <span>↳</span></span>
      </div>
    </div>
  )
}

export default memo(PeriodicTable)
