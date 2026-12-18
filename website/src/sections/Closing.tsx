import { useState } from 'react'
import Writeup, { reportBlocks } from '../components/Writeup'
import { ai, appendix, conclusions, site, workbench, workDistribution } from '../content'
import { Button, SectionHead, Text, media } from '../components/ui'
import './Hardware.css'
import './Closing.css'

function Row({ title, n, children, open, onToggle }: { title: string; n: string; children: React.ReactNode; open: boolean; onToggle: () => void }) {
  const id = `ap-${n}`
  return (
    <li className={`ap ${open ? 'is-open' : ''}`}>
      <h4>
        <button className="ap__btn" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="mono ap__n">{n}</span><span className="display ap__t">{title}</span><span className="ap__plus" aria-hidden="true" />
        </button>
      </h4>
      <div className="ap__body" id={id} role="region"><div className="ap__inner">{children}</div></div>
    </li>
  )
}

export default function Closing() {
  const [open, setOpen] = useState<string | null>('A')
  const tog = (k: string) => setOpen(open === k ? null : k)
  return (
    <>
      <section id="conclusions" className="section frame">
        <div className="panel bg-paper pad-y">
          <div className="wrap">
            <SectionHead n="07" title="Conclusions" kicker="what we learned" lead={conclusions.text} />
            <div className="ip card bg-cream"><h3 className="label">Intellectual property</h3><Text>{conclusions.ip}</Text></div>
          </div>
          <div className="wrap"><Writeup id="conclusions" /></div>
        </div>
      </section>

      <section id="ai" className="section frame">
        <div className="panel bg-lilac pad-y">
          <div className="wrap">
            <SectionHead n="08" title="AI Usage Documentation" kicker="pair programming" />
          </div>
          <div className="wrap ai">
            <div>
              <Text>{ai.text}</Text>
            </div>
            <div className="chat card" aria-label="Excerpt of a debugging session with an AI assistant">
              <div className="chat__bar mono"><i /><i /><i /><span>debugging · encoder alignment</span></div>
              <ol className="chat__list">
                {ai.transcript.map((m, i) => (
                  <li key={i} className={`chat__msg is-${m.who}`}>
                    <span className="chat__who mono">{m.who === 'us' ? 'team' : 'assistant'}</span>
                    <Text as="span">{m.text}</Text>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="wrap"><Writeup id="ai" /></div>
        </div>
      </section>

      <section id="appendix" className="section frame">
        <div className="panel bg-cream pad-y">
          <div className="wrap">
            <SectionHead n="09" title="Appendices and References" kicker="the fine print" />
            <ol className="aps">
              <Row n="A" title="Permissions" open={open === 'A'} onToggle={() => tog('A')}>
                <ul className="checks">{appendix.permissions.map((p) => <li key={p}><span aria-hidden="true">✓</span>{p}</li>)}</ul>
              </Row>
              <Row n="B" title="Source code" open={open === 'B'} onToggle={() => tog('B')}>
                <p>The firmware is on GitHub: sharonxrzhu/pat_pat_satellite, branch ninas-branch, commit 82b4ab5, about 6,500 lines of C.</p>
                <div className="ap__btns">
                  <Button href={site.repo} external size="m">pat_pat_satellite</Button>
                  <Button href={site.reportRepo} external size="m" variant="ghost">this report</Button>
                </div>
                <div className="wu__body">{reportBlocks('appendices', (b) => b.type === 'table' && /Table 22/.test(b.caption))}</div>
              </Row>
              <Row n="C" title="Schematics" open={open === 'C'} onToggle={() => tog('C')}>
                <figure className="wu__fig">
                  <a href={media(appendix.schematics)} target="_blank" rel="noopener"><img className="schem" src={media(appendix.schematics)} alt="Overall electrical schematic" loading="lazy" /></a>
                  <figcaption>Figure 18. Overall electrical schematic.</figcaption>
                </figure>
                <div className="wu__body">{reportBlocks('appendices', (b) => b.type === 'img')}</div>
              </Row>
              <Row n="D" title="Parts list" open={open === 'D'} onToggle={() => tog('D')}>
                <table className="parts">
                  <thead><tr><th scope="col">Part</th><th scope="col">Qty</th></tr></thead>
                  <tbody>{appendix.parts.map((p) => <tr key={p.item}><td>{p.item}</td><td className="mono">{p.qty || '—'}</td></tr>)}</tbody>
                </table>
              </Row>
              <Row n="E" title="CAD designs" open={open === 'E'} onToggle={() => tog('E')}>
                <p>{workbench.note}</p>
                <ul className="wb__grid">
                  {workbench.assemblies.map((a) => (
                    <li key={a.slug}>
                      <a className={`wb__card card bg-${a.color}`} href={`${workbench.base}/${a.slug}`} target="_blank" rel="noopener">
                        <span className="wb__shot"><img src={media(a.img)} alt={`3D model: ${a.title}`} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} /></span>
                        <span className="wb__meta"><b className="display">{a.title}</b><span className="mono">{a.meta}</span></span>
                        <span className="wb__go mono">open 3D ↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Row>
              <Row n="F" title="Work distribution" open={open === 'F'} onToggle={() => tog('F')}>
                <ul className="wd">
                  {workDistribution.map((m) => (
                    <li key={m.netid} className={`wd__card card bg-${m.color}`}>
                      <h5 className="display wd__name">{m.name}</h5>
                      <span className="mono wd__id">{m.netid}</span>
                      <ul>{m.items.map((t) => <li key={t}>{t}</li>)}</ul>
                    </li>
                  ))}
                </ul>
              </Row>
              <Row n="Ref" title="References" open={open === 'R'} onToggle={() => tog('R')}>
                <div className="wu__body">{reportBlocks('appendices', (b) => b.type === 'list')}</div>
                <ul className="refs">{appendix.references.map((r) => <li key={r.label}><a href={r.href} target="_blank" rel="noreferrer">{r.label} ↗</a></li>)}</ul>
              </Row>
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}
