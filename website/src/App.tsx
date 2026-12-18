import { useState } from 'react'
import { useSmoothScroll } from './lib/motion'
import Preloader from './sections/Preloader'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import Intro from './sections/Intro'
import Hardware from './sections/Hardware'
import Design from './sections/Design'
import PacketLab from './sections/PacketLab'
import Moods from './sections/Moods'
import Software from './sections/Software'
import Clips from './sections/Clips'
import Results from './sections/Results'
import Journey from './sections/Journey'
import Closing from './sections/Closing'
import Footer from './sections/Footer'
import { Ticker } from './components/ui'
import { site, tickerWords } from './content'
import Oled from './components/Oled'

export default function App() {
  useSmoothScroll()
  const [booted, setBooted] = useState(false)
  return (
    <>
      <a className="skip" href="#intro">Skip to the report</a>
      <Preloader onDone={() => setBooted(true)} />
      <Nav />
      <main className="site-main">
        <p className="gradebar">
          For grading, the report-style version may be easier to read:{' '}
          <a href={site.reportStyle} target="_blank" rel="noopener">open the report-style website ↗</a>
          <span className="gradebar__tip"> (also the yellow “Report view” button in the top bar)</span>
        </p>
        <Hero booted={booted} />
        <div className="section blockband" aria-hidden="true">
          <Ticker variant="blocks" tilt={-2.5} speed={70}
            items={tickerWords.map((w, i) => i % 3 === 1
              ? <>{w}<Oled mood="happy" bezel={false} follow={false} className="tk__face" /></>
              : w)} />
        </div>
        <Intro />
        <Clips />
        <Design />
        <Hardware />
        <Software />
        <Moods />
        <PacketLab />
        <Results />
        <Journey />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
