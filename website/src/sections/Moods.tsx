import { modes } from '../content'
import Oled from '../components/Oled'
import { Reveal, Text } from '../components/ui'
import './Moods.css'

export default function Moods() {
  return (
    <section className="section frame" aria-labelledby="moods-title">
      <div className="panel bg-tongue pad-y">
        <div className="wrap">
          <header className="moods__head">
            <span className="sh__chip"><span className="sh__n">4.7</span>OLED expressions</span>
            <Reveal as="h3" className="display moods__title" text={'Eight moods,\none tiny screen'} />
            <p className="moods__lead">Every face below is the satellite’s own eye code, ported line by line from <code className="mono">eyes.c</code> and running live in your browser: same 128 × 64 pixels, same easing, same uneven blinks. Move your mouse; they look.</p>
          </header>
          <ul className="moods">
            {modes.map((m, i) => (
              <li key={m.mood} className="mood card" style={{ rotate: `${[-2, 1.5, -1, 2, 1, -1.5, 2, -1][i]}deg` }}>
                <Oled mood={m.mood} />
                <div className="mood__txt">
                  <span className="mono mood__n">MOOD_{m.mood.toUpperCase()}</span>
                  <h4 className="display">{m.title}</h4>
                  <p>{m.when}</p>
                </div>
              </li>
            ))}
          </ul>
          <Text>TODO: How the satellite picks a mood: fault beats tired beats startled, then the mode decides.</Text>
        </div>
      </div>
    </section>
  )
}
