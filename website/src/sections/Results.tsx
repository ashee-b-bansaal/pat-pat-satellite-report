import { results } from '../content'
import Writeup from '../components/Writeup'
import { SectionHead, Text } from '../components/ui'
import './Results.css'

/* Peak wheel speed in the host simulation (report Section 5.2): sealed vs unsealed bearing. */
function WheelChart() {
  const data = results.simulation
  const max = Math.max(...data.flatMap((d) => [d.sealed, d.open]))
  return (
    <figure className="hist card">
      <figcaption className="hist__cap">
        <span className="label">Peak wheel speed, simulation</span>
        <span className="mono">rpm · seed 0</span>
      </figcaption>
      <div className="wc" role="img" aria-label={data.map((d) => `${d.scenario}: sealed ${d.sealed} rpm, seals removed ${d.open} rpm`).join('; ')}>
        {data.map((d) => (
          <div key={d.scenario} className="wc__row">
            <span className="wc__name mono">{d.scenario}</span>
            <div className="wc__bars">
              <span className="wc__bar wc__bar--sealed" style={{ width: `${(d.sealed / max) * 100}%` }}><b>{d.sealed.toLocaleString('en-US')}</b></span>
              <span className="wc__bar wc__bar--open" style={{ width: `${(d.open / max) * 100}%` }}><b>{d.open.toLocaleString('en-US')}</b></span>
            </div>
          </div>
        ))}
      </div>
      <p className="wc__key mono"><i className="wc__sw wc__sw--sealed" />sealed bearing <i className="wc__sw wc__sw--open" />seals removed</p>
      <p className="hist__unit">Simulated, not measured on hardware: the sealed bearing's drag makes the wheel spin much harder to turn the body.</p>
    </figure>
  )
}

export default function Results() {
  return (
    <section id="results" className="section frame">
      <div className="panel bg-yolk pad-y">
        <div className="wrap">
          <SectionHead n="05" label="Testing and results" title={'Did it\nwork?'} lead={results.lead} />
          <ul className="metrics">
            {results.metrics.map((m) => (
              <li key={m.label} className={`metric card ${m.value === 'TODO' ? 'is-todo' : ''}`}>
                <span className="label">{m.label}</span>
                <span className="display metric__v">{m.value === 'TODO' ? '—' : m.value}<small>{m.unit}</small></span>
                <span className="metric__note">{m.value === 'TODO' ? 'to measure · ' : ''}{m.note}</span>
              </li>
            ))}
          </ul>
          <div className="results__two">
            <WheelChart />
            <div className="results__copy"><h3 className="label">Safety and usability</h3><Text>{results.usability}</Text></div>
          </div>
        </div>
        <div className="wrap"><Writeup id="results" /></div>
      </div>
    </section>
  )
}
