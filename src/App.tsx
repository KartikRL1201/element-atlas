import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Atom, Check, ChevronDown, FlaskConical, Info, Layers3, Maximize2, Minus, Moon, MousePointer2, Pause, Play, Plus, RotateCcw, Search, Sun, Volume2, VolumeX, X } from 'lucide-react'
import { categories, elements } from './data/elements'
import type { Category } from './data/elements'
import PeriodicTable, { matchesElement } from './components/PeriodicTable'
import type { AtomSceneHandle } from './components/AtomScene'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useTheme } from './hooks/usePreferences'
import { useInteractionSounds } from './hooks/useInteractionSounds'
import InteractionRipples from './components/InteractionRipples'
import type { RippleHandle } from './components/InteractionRipples'

const AtomScene = lazy(() => import('./components/AtomScene'))

export default function App() {
  const [selected, setSelected] = useState(elements[7])
  const [playing, setPlaying] = useState(true)
  const [showShells, setShowShells] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const scene = useRef<AtomSceneHandle>(null)
  const tableRef = useRef<HTMLElement>(null)
  const aboutDialog = useRef<HTMLDialogElement>(null)
  const ripples = useRef<RippleHandle>(null)
  const reducedMotion = useReducedMotion()
  const { theme, themeTransitioning, toggleTheme } = useTheme()
  const { soundEnabled, soundSupported, toggleSounds, playSound } = useInteractionSounds()
  const family = categories[selected.category]
  const accent = theme === 'light' ? family.lightColor : family.color
  const matches = elements.filter((element) => matchesElement(element, query, category))
  const isotopeMass = Math.round(Number(selected.mass.replace(/[\[\]]/g, '')))

  useEffect(() => {
    if (!aboutOpen || !aboutDialog.current) return
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    const dialog = aboutDialog.current
    const focusable = () => [...dialog.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex="0"]')]
    focusable()[0]?.focus()
    document.body.style.overflow = 'hidden'
    const handleKeys = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setAboutOpen(false)
      if (event.key !== 'Tab') return
      const controls = focusable()
      const first = controls[0], last = controls.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', handleKeys)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeys)
      previousFocus?.focus()
    }
  }, [aboutOpen])

  function moveElement(direction: number) {
    const index = matches.findIndex((element) => element.number === selected.number)
    const nextIndex = index < 0 ? (direction > 0 ? 0 : matches.length - 1) : (index + direction + matches.length) % matches.length
    const next = matches[nextIndex]
    if (next) selectElement(next)
  }

  function handleInteraction(event: MouseEvent<HTMLDivElement>) {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!button || button.disabled || button.classList.contains('menu-dismiss')) return
    if (!reducedMotion && !button.classList.contains('theme-toggle')) {
      const rect = button.getBoundingClientRect()
      ripples.current?.pulse(event.detail ? event.clientX : rect.left + rect.width / 2,
        event.detail ? event.clientY : rect.top + rect.height / 2, Math.min(120, Math.max(65, rect.width * 1.4)))
    }
    if (button.dataset.sound === 'none' || button.classList.contains('element-cell')) return
    playSound(button.dataset.sound === 'shimmer' ? 'shimmer' : 'tap', selected.number)
  }

  function handleHover(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.element-cell')
    if (!button || (event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) return
    playSound('hover', Number(button.id.replace('element-', '')))
  }

  const selectElement = useCallback((element: typeof selected) => {
    if (element.number !== selected.number) playSound('select', element.number)
    setSelected(element)
  }, [selected.number, playSound])

  return (
    <div className={`app${focusMode ? ' focus-mode' : ''}${playing ? '' : ' motion-paused'}`} style={{ '--accent': accent } as CSSProperties}
      onClickCapture={handleInteraction} onPointerOverCapture={handleHover}>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Element Atlas home" onClick={(event) => {
          event.preventDefault(); setSelected(elements[7]); setQuery(''); setCategory(null); setFocusMode(false); scene.current?.reset()
        }}>
          <span className="brand-mark"><Atom size={25} strokeWidth={1.25} /></span>
          <span>element<span className="brand-secondary"> / atlas</span></span>
        </a>
        <div className="header-middle"><span className="status-dot" /> A LITTLE CLOSER TO MATTER</div>
        <div className="header-actions">
          <button className={`header-icon-button sound-toggle${soundEnabled ? ' enabled' : ''}`} data-sound="none"
            aria-label={soundEnabled ? 'Mute interaction sounds' : 'Enable interaction sounds'} aria-pressed={soundEnabled}
            disabled={!soundSupported} title={!soundSupported ? 'Audio is unavailable in this browser' : soundEnabled ? 'Water-drop sounds on · click to mute' : 'Enable water-drop sounds'}
            onClick={toggleSounds}>{soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
          <button className="header-icon-button theme-toggle" data-sound="shimmer" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'light'} aria-busy={themeTransitioning} title={theme === 'dark' ? 'Switch to frosted-glass light mode' : 'Switch to smoked-glass dark mode'} onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
            }}>
            <span key={theme} className="theme-icon">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</span>
          </button>
          <span className="header-action-divider" />
          <button className="about-button" aria-label="About the atlas" onClick={() => setAboutOpen(true)}><span className="about-label">About the atlas</span><ArrowUpRight size={14} /><Info className="about-mobile-icon" size={16} /></button>
        </div>
      </header>

      <main>
        <section className="explorer" aria-label="Interactive element explorer">
          <div className="intro">
            <span className="eyebrow"><span className="tiny-line" /> THE ATOMIC EXPLORER</span>
            <h1>Everything begins<br />with <em>an element.</em></h1>
            <p>Meet the matter that makes up our world.<br />Choose an element. Take a closer look.</p>
          </div>

          <aside className="element-details" aria-label="Selected element details">
            <div className="element-identity" key={`identity-${selected.number}`}>
              <div className="identity-symbol"><span className="identity-number">{String(selected.number).padStart(2, '0')}</span><span>{selected.symbol}</span><span className="identity-mass">{selected.mass}</span></div>
              <div className="identity-name"><span className="eyebrow">CURRENTLY EXPLORING</span><h2>{selected.name}</h2><span className="family-tag"><span />{family.label}</span></div>
            </div>
            <p className="element-description" key={`description-${selected.number}`}>{selected.description}</p>
            <dl className="element-facts">
              <div><dt>Atomic number</dt><dd>{selected.number}<span> Z</span></dd></div>
              <div><dt>{selected.mass.startsWith('[') ? 'Isotope mass number' : 'Atomic weight'}</dt><dd>{selected.mass}<span>{selected.mass.startsWith('[') ? '' : ' u'}</span></dd></div>
              <div><dt>State at room temp.</dt><dd><span className="state-icon" />{selected.state}</dd></div>
            </dl>
            <div className="configuration"><span className="eyebrow">ELECTRON CONFIGURATION{selected.number >= 104 ? ' · PREDICTED' : ''}</span><p>{selected.configuration}</p></div>
          </aside>

          <div className="atom-stage">
            <div className="stage-background-letter" key={`letter-${selected.number}`} aria-hidden="true">{selected.symbol}</div>
            <div className="stage-halo" aria-hidden="true" />
            <div className="atom-reveal" key={`reveal-${selected.number}`} aria-hidden="true"><span /><span /></div>
            <div className="stage-topline"><span className="stage-index">{String(selected.number).padStart(3, '0')} <span>/ 118</span></span><span className="model-tag"><span /> BOHR MODEL</span></div>
            <div className="scene-wrapper">
              <Suspense fallback={<div className="scene-loading"><Atom size={30} strokeWidth={1} /><span>Assembling your atom…</span></div>}>
                <AtomScene ref={scene} element={selected} color={accent} theme={theme} themeTransitioning={themeTransitioning} playing={playing} reducedMotion={reducedMotion} showShells={showShells} />
              </Suspense>
            </div>
            <div className="stage-crosshair top-left" aria-hidden="true" /><div className="stage-crosshair bottom-right" aria-hidden="true" />
            <div className="stage-caption"><MousePointer2 size={12} /><span>Drag to rotate <span className="caption-divider">·</span> Scroll to zoom</span></div>
            <div className="viewer-toolbar glass">
              <button title={playing ? 'Pause animation' : 'Play animation'} aria-label={playing ? 'Pause animation' : 'Play animation'} aria-pressed={!playing} onClick={() => setPlaying(!playing)} disabled={reducedMotion}>{playing && !reducedMotion ? <Pause size={15} /> : <Play size={15} />}</button>
              <span className="toolbar-divider" />
              <button title="Zoom out" aria-label="Zoom out" onClick={() => scene.current?.zoom(-1)}><Minus size={16} /></button>
              <button title="Zoom in" aria-label="Zoom in" onClick={() => scene.current?.zoom(1)}><Plus size={16} /></button>
              <span className="toolbar-divider" />
              <button title="Reset view" aria-label="Reset view" data-sound="shimmer" onClick={() => scene.current?.reset()}><RotateCcw size={15} /></button>
              <button title={showShells ? 'Hide electron shell guides' : 'Show electron shell guides'} aria-label="Show electron shell guides" aria-pressed={showShells} className={showShells ? 'active' : ''} onClick={() => setShowShells(!showShells)}><Layers3 size={16} /></button>
              <button title={focusMode ? 'Exit focus view' : 'Focus view'} aria-label={focusMode ? 'Exit focus view' : 'Focus view'} data-sound="shimmer" aria-pressed={focusMode} onClick={() => setFocusMode(!focusMode)}><Maximize2 size={15} /></button>
            </div>
          </div>

          <aside className="structure-panel" aria-label="Atomic structure">
            <div className="structure-heading"><span className="eyebrow">INSIDE THE ATOM</span><span className="tiny-line" /></div>
            <div className="particle-stat"><span className="particle-dot proton" /><span>Protons</span><strong>{selected.number}</strong><span className="particle-charge">+</span></div>
            <div className="particle-stat"><span className="particle-dot neutron" /><span>Neutrons <small>≈</small></span><strong>{isotopeMass - selected.number}</strong><span className="particle-charge">0</span></div>
            <div className="particle-stat"><span className="particle-dot electron" /><span>Electrons</span><strong>{selected.number}</strong><span className="particle-charge">−</span></div>
            <div className="shell-section"><span className="eyebrow">SHELL DISTRIBUTION</span>
              <div className="shell-chart">{selected.shells.map((count, i) => <div className="shell-column" key={i}><span>{count}</span><div className="shell-bar-track"><div key={selected.number} style={{ height: `${(count / Math.max(...selected.shells)) * 100}%`, animationDelay: `${i * 45}ms` }} /></div><small>{'KLMNOPQ'[i]}</small></div>)}</div>
              <span className="shell-notation">{selected.shells.join(' · ')}<span> e⁻</span></span>
            </div>
            <div className="model-note"><Info size={13} /><p>A way to see, not a literal picture.<br />Shell paths and nucleus are schematic; neutron count is approximate.</p></div>
          </aside>

          <div className="explorer-bottom"><button className="browse-link" onClick={() => { setFocusMode(false); tableRef.current?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' }) }}>FIND YOUR ELEMENT <ArrowDown size={13} /></button>
            <div className="element-navigation"><button aria-label="Previous element" data-sound="none" onClick={() => moveElement(-1)} disabled={!matches.length}><ArrowLeft size={14} /></button><span>{String(selected.number).padStart(3, '0')} <span>/ 118</span></span><button aria-label="Next element" data-sound="none" onClick={() => moveElement(1)} disabled={!matches.length}><ArrowRight size={14} /></button></div>
          </div>
        </section>

        <section className="table-panel glass" ref={tableRef} aria-labelledby="table-title">
          <div className="table-header">
            <div className="table-title"><span className="table-title-icon"><FlaskConical size={17} strokeWidth={1.5} /></span><h2 id="table-title">The periodic table</h2><span className="element-count">118 ELEMENTS</span></div>
            <div className="table-actions">
              <div className="search-field"><Search size={14} /><input aria-label="Search elements" placeholder="Name, symbol, or number" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={12} /></button>}</div>
              <div className="filter-wrapper">
                <button className={`filter-button${category ? ' has-filter' : ''}`} aria-expanded={filterOpen} aria-controls="family-filters" onClick={() => setFilterOpen(!filterOpen)}>{category ? categories[category].shortLabel : 'All families'}<ChevronDown size={13} /></button>
                {filterOpen && <>
                  <button className="menu-dismiss" aria-label="Close family filter" tabIndex={-1} onClick={() => setFilterOpen(false)} />
                  <div id="family-filters" className="filter-menu glass" onKeyDown={(event) => { if (event.key === 'Escape') setFilterOpen(false) }}>
                    <button onClick={() => { setCategory(null); setFilterOpen(false) }}>All families {!category && <Check size={13} />}</button>
                    {(Object.entries(categories) as [Category, typeof categories[Category]][]).map(([key, value]) => <button key={key} onClick={() => { setCategory(key); setFilterOpen(false) }}><span className="legend-dot" style={{ background: theme === 'light' ? value.lightColor : value.color }} />{value.shortLabel}{category === key && <Check size={13} />}</button>)}
                  </div>
                </>}
              </div>
            </div>
          </div>
          <PeriodicTable selected={selected} onSelect={selectElement} query={query} category={category} theme={theme} />
          {(query || category) && <div className="search-feedback" role="status">{matches.length ? `${matches.length} matching element${matches.length === 1 ? '' : 's'} highlighted` : 'No matching elements. Try another name, symbol, or number.'}<button onClick={() => { setQuery(''); setCategory(null) }}>Clear filters <X size={11} /></button></div>}
          <div className="table-footer"><div className="family-legend">{(Object.entries(categories) as [Category, typeof categories[Category]][]).map(([key, value]) => <button key={key} className={category === key ? 'legend-active' : ''} aria-pressed={category === key} onClick={() => setCategory(category === key ? null : key)}><span className="legend-dot" style={{ background: theme === 'light' ? value.lightColor : value.color }} />{value.shortLabel}</button>)}</div><span className="table-hint">Click to discover <ArrowUpRight size={11} /></span></div>
        </section>
      </main>

      <footer className="site-footer"><span>AN EXPLORATION OF THE VERY SMALL.</span><span>Made of curiosity. <span className="footer-star">✳</span></span></footer>

      {aboutOpen && <div className="modal-backdrop" onClick={() => setAboutOpen(false)} onKeyDown={(event) => { if (event.key === 'Escape') setAboutOpen(false) }}>
        <dialog open className="about-modal glass" aria-modal="true" aria-labelledby="about-title" ref={aboutDialog} tabIndex={-1} onClick={(event) => event.stopPropagation()}>
          <button className="modal-close" aria-label="Close about" onClick={() => setAboutOpen(false)}><X size={18} /></button>
          <span className="eyebrow">A LITTLE CLOSER TO MATTER</span><Atom size={40} strokeWidth={1} /><h2 id="about-title">A small atlas.<br />A whole universe.</h2>
          <p>Explore all 118 elements through interactive, stylized atomic models. Choose a cell, rotate the atom, and follow its electron shell distribution.</p>
          <p>This is an early layout prototype, not a scientific simulation. Electrons do not follow these circular paths; the nucleus is a representative cluster, and neutron counts use a rounded mass or selected isotope. Configurations for superheavy elements are predictions. Family boundaries can differ between periodic tables.</p>
          <p className="about-shortcut">Tip: use the arrow keys while focused on an element to explore the table. The speaker in the header enables soft, synthesized water-drop sounds. Your sound and theme preferences stay saved on this device.</p>
          <button className="modal-done" onClick={() => setAboutOpen(false)}>Keep exploring <ArrowRight size={15} /></button>
        </dialog>
      </div>}
      <InteractionRipples ref={ripples} />
    </div>
  )
}
