import { useRef, useState } from 'react'
import { intro, stats } from '../content'
import { Counter, SectionHead, Text, media } from '../components/ui'
import Oled from '../components/Oled'
import ExplodedSat from '../components/ExplodedSat'
import './Intro.css'

const TILE = ['yolk', 'tongue', 'sky', 'lilac']

export default function Intro() {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const play = () => {
    const v = video.current
    if (!v) return
    setPlaying(true)
    v.controls = true
    void v.play()
  }
  return (
    <section id="intro" className="section frame">
      <div className="panel bg-paper pad-y">
        <div className="wrap">
          <SectionHead n="01" title="Project Introduction" kicker="meet the satellite" lead={intro.lead} />
          <div className="intro__grid">
            <div className="intro__body">
              {intro.body.map((p) => <Text key={p.slice(0, 24)}>{p}</Text>)}
            </div>
            <ExplodedSat className="intro__cad" />
          </div>
          <ul className="intro__stats">
            {stats.map((s, i) => (
              <li key={s.label} className={`card bg-${TILE[i]}`} style={{ rotate: `${[-1.5, 1, -1, 1.5][i]}deg` }}>
                <Counter to={s.value} suffix={s.suffix} className="display intro__num" />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>

          <figure id="demo" className="player">
            <div className="player__frame">
              <video ref={video} src={media(intro.video.src)} poster={media(intro.video.poster)} preload="none" playsInline onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
              {!playing && (
                <button className="player__go" onClick={play} aria-label="Play the demonstration video">
                  <span className="player__face"><Oled mood="startled" bezel={false} /></span>
                  <span className="player__label display">Play demo</span>
                </button>
              )}
              <span className="player__rec mono" aria-hidden="true"><i /> REC · 06:27</span>
            </div>
            <figcaption className="label">{intro.video.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
