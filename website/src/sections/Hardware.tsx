import Writeup from '../components/Writeup'
import { parts } from '../content'
import { SectionHead, Text, media } from '../components/ui'
import Pinout from './Pinout'
import './Teardown.css'
import './Hardware.css'

/* Hardware: the real satellite, its parts, and their roles. */
export default function Hardware() {
  return (
    <section id="hardware" className="td section">
      <div className="frame">
        <div className="panel bg-cobalt hw">
          <div className="td__stars" aria-hidden="true" />
          <div className="wrap hw__inner">
            <SectionHead n="03" title="Mechanical and Electrical Design" kicker="take it apart" />
            <img className="td__flatimg hw__bot" src={media('cutouts/satellite_hero.webp')} alt="The assembled Pat Pat Satellite" />

            <ol className="td__flatlist">
              {parts.map((p, i) => (
                <li key={p.id} className="card hw__part">
                  <span className="mono td__idx">{String(i + 1).padStart(2, '0')} / {String(parts.length).padStart(2, '0')}</span>
                  <h3 className="display td__name">{p.name}</h3>
                  <Text>{p.text}</Text>
                </li>
              ))}
            </ol>
          </div>
          <div className="wrap"><Writeup id="hardware" /></div>
        </div>
      </div>
      <Pinout />
    </section>
  )
}
