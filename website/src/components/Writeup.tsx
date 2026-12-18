import { useId, useState } from 'react'
import report from '../report.json'
import { media } from './ui'
import './Writeup.css'

/*
 * The team's written report, section by section. The text comes from the report's
 * index.html via scripts/import-report.mjs, so edit it there, not here.
 */
type Cell = { h: boolean; html: string; span: number }
type Block =
  | { type: 'h'; id: string; text: string }
  | { type: 'p' | 'note' | 'eq'; html: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; caption: string; rows: Cell[][]; empty: boolean }
  | { type: 'todo'; text: string; items: string[] }
  | { type: 'img'; src: string; alt: string; caption: string }
  | { type: 'slot'; text: string; caption: string }
  | { type: 'raw'; html: string; caption: string }

const sections = (report as unknown as { sections: Record<string, { title: string; blocks: Block[] }> }).sections

function render(b: Block, i: number) {
  switch (b.type) {
    case 'h': return <h4 key={i} id={b.id ? `r-${b.id}` : undefined} className="wu__h">{b.text}</h4>
    case 'p': return <p key={i} dangerouslySetInnerHTML={{ __html: b.html }} />
    case 'note': return <p key={i} className="wu__note" dangerouslySetInnerHTML={{ __html: b.html }} />
    case 'eq': return <p key={i} className="wu__eq" dangerouslySetInnerHTML={{ __html: b.html }} />
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul'
      return <L key={i}>{b.items.map((t, j) => <li key={j} dangerouslySetInnerHTML={{ __html: t }} />)}</L>
    }
    case 'table':
      if (b.empty) return <div key={i} className="todo"><span className="todo__tag">to write</span>{b.caption || 'Table'}: still empty in the report.</div>
      return (
        <div key={i} className="wu__table">
          <table>
            {b.caption && <caption dangerouslySetInnerHTML={{ __html: b.caption }} />}
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j}>{r.map((c, k) => c.h
                  ? <th key={k} colSpan={c.span} dangerouslySetInnerHTML={{ __html: c.html }} />
                  : <td key={k} colSpan={c.span} dangerouslySetInnerHTML={{ __html: c.html }} />)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'todo':
      return (
        <div key={i} className="todo"><span className="todo__tag">to write</span>{b.text}
          {b.items.length > 0 && <ul>{b.items.map((t, j) => <li key={j}>{t}</li>)}</ul>}
        </div>
      )
    case 'img':
      return (
        <figure key={i} className="wu__fig">
          <img src={media(b.src)} alt={b.alt} loading="lazy" />
          {b.caption && <figcaption dangerouslySetInnerHTML={{ __html: b.caption }} />}
        </figure>
      )
    case 'slot':
      return <div key={i} className="todo"><span className="todo__tag">figure to add</span>{b.caption || b.text}</div>
    case 'raw':
      return (
        <figure key={i} className="wu__fig wu__raw">
          <div dangerouslySetInnerHTML={{ __html: b.html }} />
          {b.caption && <figcaption dangerouslySetInnerHTML={{ __html: b.caption }} />}
        </figure>
      )
  }
}

/* Blocks from one report section, for showing a single table or figure elsewhere. */
export function reportBlocks(id: string, keep: (b: Block) => boolean) {
  return (sections[id]?.blocks ?? []).filter(keep).map(render)
}
export type { Block }

export default function Writeup({ id, label }: { id: string; label?: string }) {
  const sec = sections[id]
  const [open, setOpen] = useState(false)
  const bodyId = useId()
  if (!sec || !sec.blocks.length) return null
  const blocks = sec.blocks
  const words = blocks.reduce((n, b) => n + JSON.stringify(b).length, 0)
  const long = words > 2400
  return (
    <section className={`wu card ${open ? 'is-open' : ''}`} aria-label={`${sec.title}: written report`}>
      <header className="wu__top">
        <span className="label">{label ?? 'The write-up'} · {sec.title}</span>
        <a className="wu__src mono" href={`${(report as { url: string }).url}#${id}`} target="_blank" rel="noopener">open in plain report ↗</a>
      </header>
      <div id={bodyId} className={`wu__body ${long ? 'is-long' : ''}`}>{blocks.map(render)}</div>
      {long && (
        <button className="wu__more" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={bodyId}>
          {open ? 'Show less ↑' : 'Read the full section ↓'}
        </button>
      )}
    </section>
  )
}
