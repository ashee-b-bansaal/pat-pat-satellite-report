/*
 * Reads the team's plain HTML report (the repo's index.html) and turns it into
 * src/report.json, which the website renders in each section's "full write-up".
 * So the team keeps editing ONE file, index.html, and both sites stay in step.
 *
 *   node scripts/import-report.mjs [path/to/index.html]
 *
 * Default path: ../index.html (the website lives in website/ inside the report repo).
 * Images referenced by the report are copied into public/media/report/.
 */
import { parse } from 'node-html-parser'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { dirname, resolve, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const src = resolve(process.argv[2] ?? process.env.REPORT_HTML ?? resolve(root, '..', 'index.html'))
const REPORT_URL = 'https://ashee-b-bansaal.github.io/pat-pat-satellite-report/'

if (!existsSync(src)) {
  console.warn(`[import-report] ${src} not found; keeping the existing src/report.json`)
  process.exit(0)
}
const html = readFileSync(src, 'utf8')
const doc = parse(html, { comment: false })
const srcDir = dirname(src)
const mediaOut = resolve(root, 'public/media/report')
mkdirSync(mediaOut, { recursive: true })

const INLINE = new Set(['a', 'code', 'strong', 'em', 'b', 'i', 'sub', 'sup', 'br', 'small', 'span'])
const clean = (s) => s.replace(/\s+/g, ' ').trim()

/** Inline HTML with only safe tags kept; links made absolute to the published report. */
function inline(node) {
  let out = ''
  for (const c of node.childNodes) {
    if (c.nodeType === 3) { out += c.rawText; continue }
    if (c.nodeType !== 1) continue
    const tag = c.rawTagName?.toLowerCase()
    if (!INLINE.has(tag)) { out += inline(c); continue }
    if (tag === 'br') { out += '<br>'; continue }
    if (tag === 'span') { out += inline(c); continue }
    if (tag === 'a') {
      let href = c.getAttribute('href') ?? ''
      if (href.startsWith('#') || !/^[a-z]+:/i.test(href)) href = REPORT_URL + href
      out += `<a href="${href.replace(/"/g, '&quot;')}" target="_blank" rel="noopener">${inline(c)}</a>`
      continue
    }
    out += `<${tag}>${inline(c)}</${tag}>`
  }
  return out.replace(/\s+/g, ' ')
}

function copyImage(rel) {
  const from = resolve(srcDir, rel)
  if (!existsSync(from)) return null
  const name = basename(rel).replace(/[^A-Za-z0-9_.]/g, '_')
  copyFileSync(from, resolve(mediaOut, name))
  return `report/${name}`
}

function table(t) {
  const caption = t.querySelector('caption')
  const rows = t.querySelectorAll('tr').map((tr) =>
    tr.childNodes.filter((c) => c.nodeType === 1 && /^(td|th)$/i.test(c.rawTagName))
      .map((c) => ({ h: c.rawTagName.toLowerCase() === 'th', html: clean(inline(c)), span: Number(c.getAttribute('colspan') ?? 1) })))
    .filter((r) => r.length)
  const empty = rows.slice(1).every((r) => r.every((c) => !c.html))
  return { type: 'table', caption: caption ? clean(inline(caption)) : '', rows, empty }
}

function blocks(el) {
  const out = []
  for (const c of el.childNodes) {
    if (c.nodeType !== 1) continue
    const tag = c.rawTagName.toLowerCase()
    const cls = c.getAttribute('class') ?? ''
    if (tag === 'h2') continue
    if (tag === 'h3' || tag === 'h4') {
      out.push({ type: 'h', id: c.getAttribute('id') ?? '', text: clean(c.text) })
    } else if (tag === 'p') {
      const h = clean(inline(c))
      if (!h) continue
      out.push({ type: cls.includes('draft-note') ? 'note' : 'p', html: h })
    } else if (tag === 'ul' || tag === 'ol') {
      out.push({ type: 'list', ordered: tag === 'ol', items: c.querySelectorAll('li').map((li) => clean(inline(li))) })
    } else if (tag === 'table') {
      out.push(table(c))
    } else if (tag === 'div' && cls.includes('todo')) {
      const items = c.querySelectorAll('li').map((li) => clean(li.text))
      const head = clean(c.childNodes.filter((n) => n.nodeType === 3 || !/^(ul|ol)$/i.test(n.rawTagName ?? '')).map((n) => n.text).join(' '))
      out.push({ type: 'todo', text: head, items })
    } else if (tag === 'div' && cls.includes('eq')) {
      const t = clean(inline(c))
      out.push(t.startsWith('[') ? { type: 'todo', text: t.replace(/^\[|\]$/g, ''), items: [] } : { type: 'eq', html: t })
    } else if (tag === 'div' && cls.includes('row')) {
      out.push(...blocks(c))
    } else if (tag === 'figure') {
      out.push(...figure(c))
    } else if (tag === 'details') {
      continue // source-code placeholders; the site has its own code appendix
    } else if (tag === 'div' || tag === 'section') {
      out.push(...blocks(c))
    }
  }
  return out
}

function figure(f) {
  const cap = f.querySelector('figcaption')
  const caption = cap ? clean(inline(cap)) : ''
  const img = f.querySelector('img')
  if (img) {
    const media = copyImage(img.getAttribute('src') ?? '')
    if (media) return [{ type: 'img', src: media, alt: img.getAttribute('alt') ?? caption, caption }]
  }
  if (f.querySelector('.slot')) {
    return [{ type: 'slot', text: clean(f.querySelector('.slot').text), caption }]
  }
  if (f.querySelector('svg') || f.querySelector('.architecture') || f.querySelector('.flow-stack') || f.querySelector('.arch-block')) {
    const body = f.childNodes.filter((n) => n.nodeType === 1 && n.rawTagName.toLowerCase() !== 'figcaption').map((n) => n.toString()).join('')
    return [{ type: 'raw', html: body, caption }]
  }
  return []
}

const sections = {}
for (const s of doc.querySelectorAll('section[id]')) {
  const id = s.getAttribute('id')
  const h2 = s.querySelector('h2')
  sections[id] = { id, title: clean((h2?.text ?? id).replace(/^\d+\.\s*/, '')), blocks: blocks(s) }
}
// Intro lines from the report's header
const header = { soundbite: clean(doc.querySelector('.soundbite')?.text ?? '') }

const out = { source: 'index.html', url: REPORT_URL, header, sections }
writeFileSync(resolve(root, 'src/report.json'), JSON.stringify(out, null, 1) + '\n')
const count = Object.values(sections).reduce((n, s) => n + s.blocks.length, 0)
console.log(`[import-report] ${Object.keys(sections).length} sections, ${count} blocks from ${src}`)
