import Writeup from '../components/Writeup'
import { parts, workbench } from '../content'
import { Reveal, Text, media } from '../components/ui'
import Pinout from './Pinout'
import './Teardown.css'
import './Hardware.css'

/* Hardware: the real satellite, its parts, and the live CAD on our lab Pi. */
export default function Hardware() {
  return (
    <section id="hardware" className="td section">
      <div className="frame">
        <div className="panel bg-cobalt hw">
          <div className="td__stars" aria-hidden="true" />
          <div className="wrap hw__inner">
            <header className="hw__head">
              <span className="sh__chip"><span className="sh__n">03</span>Hardware</span>
              <Reveal as="h2" className="display td__title" text={'Take it\napart'} />
            </header>
            <img className="td__flatimg hw__bot" src={media('cutouts/satellite_hero.webp')} alt="The assembled Pat Pat Satellite" />

            <ol className="td__flatlist">
              {parts.map((p, i) => (
                <li key={p.id} className="card hw__part">
                  <span className="mono td__idx">{String(i + 1).padStart(2, '0')} / {String(parts.length).padStart(2, '0')}</span>
                  <h3 className="display td__name">{p.name}</h3>
                  <span className="td__who label">Built by {p.who}</span>
                  <Text>{p.text}</Text>
                </li>
              ))}
            </ol>

            <div className="wb">
              <div className="wb__head">
                <span className="label wb__live"><i aria-hidden="true" />Live on our workbench</span>
                <p className="lead">{workbench.note}</p>
              </div>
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
            </div>
          </div>
          <div className="wrap"><Writeup id="hardware" /></div>
        </div>
      </div>
      <Pinout />
    </section>
  )
}
