import { useRef } from 'react'
import { clips } from '../content'
import { Reveal, media } from '../components/ui'
import './Clips.css'

function Clip({ c, i }: { c: (typeof clips)[number]; i: number }) {
  const v = useRef<HTMLVideoElement>(null)
  const play = () => { const el = v.current; if (el) { el.currentTime = el.currentTime || 0; void el.play().catch(() => {}) } }
  const stop = () => v.current?.pause()
  return (
    <li className={`clip card bg-${c.color}`} style={{ rotate: `${[-2, 1.5, -1, 2, -1.5][i % 5]}deg` }}
      onPointerEnter={play} onPointerLeave={stop} onFocus={play} onBlur={stop} tabIndex={0}>
      <div className="clip__media">
        <video ref={v} src={media(c.src)} poster={media(c.poster)} muted loop playsInline preload="none" aria-label={`${c.title}: ${c.note}`} />
        <span className="clip__play" aria-hidden="true">▶</span>
      </div>
      <div className="clip__txt"><h4 className="display">{c.title}</h4><p>{c.note}</p></div>
    </li>
  )
}

export default function Clips() {
  return (
    <section className="section frame" aria-labelledby="clips-title">
      <div className="panel bg-ink pad-y clips">
        <div className="wrap">
          <header className="clips__head">
            <span className="sh__chip"><span className="sh__n">5</span>Video evidence from testing</span>
            <Reveal as="h3" className="display clips__title" text="Hover to play" />
          </header>
          <ul className="clips__grid">{clips.map((c, i) => <Clip key={c.src} c={c} i={i} />)}</ul>
        </div>
      </div>
    </section>
  )
}
