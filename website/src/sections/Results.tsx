import { results } from '../content'
import Writeup from '../components/Writeup'
import { SectionHead, Text } from '../components/ui'
import './Results.css'

/* Report Table 11: final error of each step in the two best angle-mode tuning runs (measured). */
function WheelChart() {
  const data = results.angleRuns
  const max = 5
  return (
    <figure className="hist card">
      <figcaption className="hist__cap">
        <span className="label">Angle mode, final error per step</span>
        <span className="mono">degrees · Table 11</span>
      </figcaption>
      <div className="wc" role="img" aria-label={data.map((d) => `${d.step}: run 1 ${d.a}°, repeat ${d.b}°`).join('; ')}>
        {data.map((d) => (
          <div key={d.step} className="wc__row">
            <span className="wc__name mono">{d.step}</span>
            <div className="wc__bars">
              <span className="wc__bar wc__bar--sealed" style={{ width: `${(d.a / max) * 100}%` }}><b>{d.a.toFixed(1)}°</b></span>
              <span className="wc__bar wc__bar--open" style={{ width: `${(d.b / max) * 100}%` }}><b>{d.b.toFixed(1)}°</b></span>
            </div>
          </div>
        ))}
      </div>
      <p className="wc__key mono"><i className="wc__sw wc__sw--sealed" />smoothed gyro, unload at saturation <i className="wc__sw wc__sw--open" />repeat run</p>
      <p className="hist__unit">Measured on the real satellite over Bluetooth, six-step sequence. Scores 3.61 and 3.28.</p>
    </figure>
  )
}

export default function Results() {
  return (
    <section id="results" className="section frame">
      <div className="panel bg-yolk pad-y">
        <div className="wrap">
          <SectionHead n="05" title="Testing and Results" kicker="did it work?" lead={results.lead} />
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
