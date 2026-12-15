import { useEffect, useRef } from 'react'
import Writeup from '../components/Writeup'
import type { ReactNode } from 'react'
import { software } from '../content'
import { gsap, ScrollTrigger, reduced } from '../lib/motion'
import { SectionHead, Text } from '../components/ui'
import './Software.css'

/* A tiny C highlighter: comments, strings, numbers, keywords, CONSTANTS, calls. */
const KW = /\b(if|else|while|for|return|static|const|void|int|float|uint8_t|uint16_t|int16_t|uint32_t|size_t|true|false|break|case|switch)\b/
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\/\/[^\n]*)|("[^"\n]*")|(\b0x[0-9A-Fa-f]+\b|\b\d+(?:\.\d+)?f?\b)|(\b[A-Z][A-Z0-9_]{2,}\b)|(\b[a-z_][a-z0-9_]*(?=\())|(\b[a-z_][a-z0-9_]*\b)/g
  let last = 0, m: RegExpExecArray | null, k = 0
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index))
    const [t] = m
    const cls = m[1] ? 'c-com' : m[2] ? 'c-str' : m[3] ? 'c-num' : m[4] ? 'c-const' : m[5] ? 'c-fn' : KW.test(t) ? 'c-kw' : ''
    out.push(cls ? <span key={k++} className={cls}>{t}</span> : t)
    last = m.index + t.length
  }
  out.push(code.slice(last))
  return out
}

export function CodeWindow({ file, code, className = '' }: { file: string; code: string; className?: string }) {
  return (
    <div className={`code ${className}`}>
      <div className="code__bar"><i /><i /><i /><span className="mono">{file}</span></div>
      <pre className="code__body mono"><code>{code.split('\n').map((line, i) => (
        <span className="code__line" key={i}><span className="code__ln">{i + 1}</span>{highlight(line)}{'\n'}</span>
      ))}</code></pre>
    </div>
  )
}

export default function Software() {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = list.current
    if (!el || reduced()) return
    const cards = Array.from(el.querySelectorAll<HTMLElement>('.stack__card'))
    const sts = cards.slice(0, -1).map((card, i) => {
      const next = cards[i + 1]
      const tween = gsap.to(card.querySelector('.stack__inner'), { scale: .9, rotate: i % 2 ? 2 : -2, filter: 'brightness(.82)', ease: 'none' })
      return ScrollTrigger.create({ trigger: next, start: 'top bottom', end: 'top 15%', scrub: true, animation: tween })
    })
    return () => sts.forEach((s) => { s.animation?.kill(); s.kill() })
  }, [])

  return (
    <section id="software" className="section frame">
      <div className="panel bg-paper pad-y">
        <div className="wrap">
          <SectionHead n="04" title="Software Design" kicker="code that behaves" lead="We wrote the application in C using the Pico SDK and the course protothread library. The final design divides the system between two Pico 2 W boards: the remote runs the Bluetooth gamepad interface and a UDP client, while the satellite runs the access point and the actual motion and interaction logic." />
          <ol className="stack" ref={list}>
            {software.map((s, i) => (
              <li key={s.id} id={s.id} className="stack__card" style={{ top: `calc(90px + ${i * 18}px)` }}>
                <div className={`stack__inner card bg-${s.color}`}>
                  <div className="stack__copy">
                    <span className="stack__tag label">{s.n} · {s.tag}</span>
                    <h3 className="display stack__title">{s.title}</h3>
                    <Text>{s.text}</Text>
                  </div>
                  <CodeWindow file={s.file} code={s.code} />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap"><Writeup id="software" /></div>
      </div>
    </section>
  )
}
