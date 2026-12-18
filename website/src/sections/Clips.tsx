import { useEffect, useRef, useState } from 'react'
import { clips } from '../content'
import { Reveal, media } from '../components/ui'
import './Clips.css'

function Clip({ c, i }: { c: (typeof clips)[number]; i: number }) {
  const v = useRef<HTMLVideoElement>(null)
  const li = useRef<HTMLLIElement>(null)
  const [busy, setBusy] = useState(false)
  const [on, setOn] = useState(false)
  /* Start downloading a little before the card scrolls into view, so a hover plays at once. */
  useEffect(() => {
    const el = li.current, vid = v.current
    if (!el || !vid) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { vid.preload = 'auto'; vid.load(); io.disconnect() }
    }, { rootMargin: '800px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const play = () => {
    const el = v.current
    if (!el) return
    setOn(true)
    if (el.readyState < 3) setBusy(true)
    void el.play().catch(() => setOn(false))
  }
  const stop = () => { v.current?.pause(); setOn(false) }
  return (
    <li ref={li} className={`clip card bg-${c.color} ${on ? 'is-on' : ''}`} style={{ rotate: `${[-2, 1.5, -1, 2, -1.5][i % 5]}deg` }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') play() }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') stop() }}
      onClick={() => (v.current && !v.current.paused ? stop() : play())}
      onFocus={play} onBlur={stop} tabIndex={0}>
      <div className="clip__media">
        <video ref={v} src={media(c.src)} poster={media(c.poster)} muted loop playsInline preload="none" aria-label={`${c.title}: ${c.note}`}
          onPlaying={() => setBusy(false)} onWaiting={() => setBusy(true)} />
        <span className="clip__play" aria-hidden="true">{busy ? '…' : '▶'}</span>
        {busy && <span className="clip__busy mono" aria-hidden="true">loading…</span>}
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
            <Reveal as="h3" className="display clips__title" text="Hover or tap to play" />
          </header>
          <ul className="clips__grid">{clips.map((c, i) => <Clip key={c.src} c={c} i={i} />)}</ul>
        </div>
      </div>
    </section>
  )
}
