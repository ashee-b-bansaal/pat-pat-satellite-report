import { useState } from 'react'
import { Reveal, Text, media } from '../components/ui'
import './Pinout.css'

/* Physical pin -> name on a Pico 2 W (pin 1 top-left, 21 bottom-right, counted round the board). */
const LEFT = ['GP0', 'GP1', 'GND', 'GP2', 'GP3', 'GP4', 'GP5', 'GND', 'GP6', 'GP7', 'GP8', 'GP9', 'GND', 'GP10', 'GP11', 'GP12', 'GP13', 'GND', 'GP14', 'GP15']
const RIGHT = ['VBUS', 'VSYS', 'GND', '3V3_EN', '3V3', 'VREF', 'GP28', 'GND', 'GP27', 'GP26', 'RUN', 'GP22', 'GND', 'GP21', 'GP20', 'GP19', 'GP18', 'GND', 'GP17', 'GP16']

/* What the satellite board uses each pin for: Table 4 of the report (Xinrong's wiring). */
const USE: Record<string, { what: string; group: string }> = {
  GP0: { what: 'I²C0 SDA: MPU6050 gyro + SSD1306 OLED', group: 'i2c' },
  GP1: { what: 'I²C0 SCL: MPU6050 gyro + SSD1306 OLED', group: 'i2c' },
  GP10: { what: 'I²C1 SDA: both BH1750 light sensors (0x23 left, 0x5C right)', group: 'i2c' },
  GP11: { what: 'I²C1 SCL: both BH1750 light sensors', group: 'i2c' },
  GP2: { what: 'DRV8833 AIN1: wheel motor PWM', group: 'motor' },
  GP3: { what: 'DRV8833 AIN2: wheel motor PWM', group: 'motor' },
  GP5: { what: 'DRV8833 nSLEEP: driver enable', group: 'motor' },
  GP9: { what: 'TTP223 touch sensor: the "pat"', group: 'face' },
  GP12: { what: 'Right wing servo (MG90S)', group: 'wings' },
  GP13: { what: 'Left wing servo (MG90S)', group: 'wings' },
  GP27: { what: 'ADC1: right solar panel voltage', group: 'solar' },
  GP28: { what: 'ADC2: left solar panel voltage', group: 'solar' },
  '3V3': { what: '3.3 V out to sensors, OLED and touch', group: 'power' },
  VSYS: { what: '5 V in from the buck converter, through a 1N5819 diode', group: 'power' },
}
const GROUPS = [
  { id: 'i2c', label: 'I²C sensors + OLED', color: 'sky' },
  { id: 'motor', label: 'Wheel motor', color: 'yolk' },
  { id: 'face', label: 'Touch', color: 'tongue' },
  { id: 'wings', label: 'Wings', color: 'tomato' },
  { id: 'solar', label: 'Solar panels', color: 'mint' },
  { id: 'power', label: 'Power', color: 'lilac' },
]

export default function Pinout() {
  const [hover, setHover] = useState<string | null>(null)
  const [group, setGroup] = useState<string | null>(null)
  const info = hover ? USE[hover] : null
  const pin = (name: string, i: number, side: 'l' | 'r') => {
    const u = USE[name]
    const lit = u && (!group || u.group === group)
    return (
      <li key={side + i}
        className={`pin ${name === 'GND' ? 'is-gnd' : ''} ${u ? `is-used g-${u.group}` : ''} ${lit ? 'is-lit' : ''} ${hover === name ? 'is-hover' : ''}`}
        onPointerEnter={() => setHover(name)} onPointerLeave={() => setHover(null)}
        tabIndex={u ? 0 : -1} onFocus={() => setHover(name)} onBlur={() => setHover(null)}>
        <span className="pin__pad" />
        <span className="pin__name mono">{name}</span>
        {u && <span className="pin__use">{u.what}</span>}
      </li>
    )
  }
  return (
    <div className="section frame">
      <div className="panel bg-cream pad-y">
        <div className="wrap po">
          <div className="po__copy">
            <span className="sh__chip"><span className="sh__n">3.7</span>GPIO assignments and communication interfaces</span>
            <Reveal as="h3" className="display po__title" text={'Every pin\nhas a job'} />
            <Text>The Pico 2 W runs every sensor, actuator and the display: two independent I²C buses, PWM outputs, digital GPIO and analog inputs, all on one common ground. Hover a pin to see its job.</Text>
            <div className="po__legend" role="group" aria-label="Filter pins">
              {GROUPS.map((g) => (
                <button key={g.id} className={`po__chip bg-${g.color} ${group === g.id ? 'is-on' : ''}`} onClick={() => setGroup(group === g.id ? null : g.id)} aria-pressed={group === g.id}>{g.label}</button>
              ))}
            </div>
            <div className="po__readout card mono" aria-live="polite">
              {info ? <><b>{hover}</b> → {info.what}</> : hover ? <><b>{hover}</b> → unused</> : 'hover a pin…'}
            </div>
            <figure className="po__schem card">
              <a href={media('report/electrical_con.png')} target="_blank" rel="noopener"><img src={media('report/electrical_con.png')} alt="Overall electrical schematic of the satellite" loading="lazy" /></a>
              <figcaption className="mono">Figure 18. Overall electrical schematic (Xinrong). Click to enlarge.</figcaption>
            </figure>
          </div>
          <div className="po__board" aria-label="Raspberry Pi Pico 2 W pinout with the pins the satellite uses highlighted">
            <div className="po__pcb">
              <span className="po__usb" />
              <span className="po__chip-rp mono">RP2350</span>
              <span className="po__radio mono">CYW43439<br /><small>Wi-Fi + BT</small></span>
              <span className="po__brand mono">Pico 2 W</span>
            </div>
            <ol className="po__col po__col--l">{LEFT.map((n, i) => pin(n, i, 'l'))}</ol>
            <ol className="po__col po__col--r">{RIGHT.map((n, i) => pin(n, i, 'r'))}</ol>
          </div>
        </div>
      </div>
    </div>
  )
}
