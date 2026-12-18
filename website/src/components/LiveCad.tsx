import { useState } from 'react'
import { workbench } from '../content'
import { media } from './ui'
import './LiveCad.css'

/*
 * The drawer-stack assembly from our Workbench Studio on the lab Pi.
 * Hovering (or tapping) loads the live 3D viewer in place. The Pi only allows
 * itself as a frame parent today (CSP frame-ancestors 'self'), so the live view
 * stays off until `workbench.embed` is true; until then hover offers the link.
 */
export default function LiveCad({ className = '' }: { className?: string }) {
  const a = workbench.assemblies.find((x) => x.slug === 'drawer-stack')!
  const url = `${workbench.base}/${a.slug}`
  const [live, setLive] = useState(false)
  const on = () => setLive(true)
  return (
    <figure className={`lc ${className}`}>
      <div className={`lc__stage ${live ? 'is-live' : ''}`} onPointerEnter={on} onFocus={on} onClick={on} tabIndex={0}
        role="group" aria-label={`3D model: ${a.title}`}>
        <img className="lc__poster" src={media(a.img)} alt={`3D model of the satellite: ${a.title}`} loading="lazy" />
        {live && workbench.embed && <iframe className="lc__frame" src={url} title={`Live 3D model: ${a.title}`} loading="lazy" />}
        {!(live && workbench.embed) && (
          <a className="lc__open mono" href={url} target="_blank" rel="noopener">{live ? 'open the live 3D model ↗' : 'hover to explore in 3D'}</a>
        )}
      </div>
      <figcaption className="label">Our CAD: the satellite with its electronics drawer and stacked breadboards ({a.meta}).</figcaption>
    </figure>
  )
}
