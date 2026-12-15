import { useState } from 'react'
import Writeup from '../components/Writeup'
import { ai, appendix, conclusions, site, team } from '../content'
import Oled from '../components/Oled'
import { Button, SectionHead, Text, media } from '../components/ui'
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
          <div className="wrap ai">
            <div>
              <SectionHead n="08" title="AI Usage Documentation" kicker="pair programming" />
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

      <section className="section frame" aria-labelledby="team-title">
        <div className="panel bg-ink pad-y team">
          <div className="wrap">
            <header className="team__head">
              <span className="sh__chip"><span className="sh__n">App. E</span>Work distribution</span>
              <h3 id="team-title" className="display team__title">Three people,<br />one satellite</h3>
            </header>
            <ul className="team__grid">
              {team.map((t, i) => (
                <li key={t.netid} className={`member card bg-${t.color}`} style={{ rotate: `${[-2, 1.5, -1][i]}deg` }}>
                  <Oled mood={t.mood} />
                  <div>
                    <h4 className="display member__name">{t.name}</h4>
                    <span className="mono member__id">{t.netid}@cornell.edu</span>
                  </div>
                  <p className="member__role">{t.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="appendix" className="section frame">
        <div className="panel bg-cream pad-y">
          <div className="wrap">
            <SectionHead n="09" title="Appendices and References" kicker="the fine print" />
            <ol className="aps">
              <Row n="A" title="Permissions" open={open === 'A'} onToggle={() => tog('A')}>
                <ul className="checks">{appendix.permissions.map((p) => p.startsWith('TODO:') ? <li key={p} className="is-todo"><Text>{p}</Text></li> : <li key={p}><span aria-hidden="true">✓</span>{p}</li>)}</ul>
              </Row>
              <Row n="B" title="Source code" open={open === 'B'} onToggle={() => tog('B')}>
                <p>The firmware is on GitHub: sharonxrzhu/pat_pat_satellite, branch ninas-branch, commit 82b4ab5, about 6,500 lines of C.</p>
                <div className="ap__btns">
                  <Button href={site.repo} external size="m">pat_pat_satellite</Button>
                  <Button href={site.reportRepo} external size="m" variant="ghost">this report</Button>
                </div>
              </Row>
              <Row n="C" title="Schematics" open={open === 'C'} onToggle={() => tog('C')}>
                <a href={media(appendix.schematics)} target="_blank" rel="noopener"><img className="schem" src={media(appendix.schematics)} alt="Overall electrical schematic" loading="lazy" /></a>
              </Row>
              <Row n="D" title="Parts list" open={open === 'D'} onToggle={() => tog('D')}>
                <table className="parts">
                  <thead><tr><th scope="col">Part</th><th scope="col">Qty</th><th scope="col">Cost</th></tr></thead>
                  <tbody>{appendix.parts.map((p) => <tr key={p.item}><td>{p.item}</td><td className="mono">{p.qty || "—"}</td><td className={`mono ${p.cost === 'TODO' ? 'is-todo' : ''}`}>{p.cost === 'TODO' ? 'to add' : p.cost}</td></tr>)}</tbody>
                </table>
              </Row>
              <Row n="E" title="References" open={open === 'E'} onToggle={() => tog('E')}>
                <ul className="refs">{appendix.references.map((r) => <li key={r.label}>{r.href === 'TODO' ? <span className="is-todo">{r.label} · link to add</span> : <a href={r.href} target="_blank" rel="noreferrer">{r.label} ↗</a>}</li>)}</ul>
              </Row>
            </ol>
          </div>
          <div className="wrap"><Writeup id="appendices" /></div>
        </div>
      </section>
    </>
  )
}
