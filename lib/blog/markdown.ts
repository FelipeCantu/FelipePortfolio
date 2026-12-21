/**
 * A tiny Markdown-to-Portable-Text converter for the blog posts that live in this repo
 * (lib/blog/posts.ts). It covers only what those posts use, so they render through the
 * same <PortableText> components as the Sanity posts:
 *
 *   ## Heading / ### Subheading     > Quote
 *   - bullet item                   1. numbered item
 *   **bold**   *italic*   [link text](/path or https://...)
 *   ![alt text](/images/blog/file.png "Caption")   (an image on its own line)
 *
 * Blocks are separated by a blank line; consecutive list lines form one list.
 */

type Span = { _type: 'span'; _key: string; text: string; marks: string[] }
type LinkDef = { _type: 'link'; _key: string; href: string }
export type PTImage = { _type: 'image'; _key: string; src: string; alt: string; caption?: string }
export type PTBlock = {
  _type: 'block'
  _key: string
  style: string
  children: Span[]
  markDefs: LinkDef[]
  listItem?: 'bullet' | 'number'
  level?: number
}

function parseInline(text: string, key: string): { children: Span[]; markDefs: LinkDef[] } {
  const children: Span[] = []
  const markDefs: LinkDef[] = []
  // Links first, then bold / italic inside each piece
  const linkRe = /\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let n = 0
  const pushText = (raw: string, extra: string[] = []) => {
    const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g
    let i = 0
    for (const m of raw.matchAll(re)) {
      if (m.index! > i) children.push({ _type: 'span', _key: `${key}s${n++}`, text: raw.slice(i, m.index), marks: extra })
      const bold = m[0].startsWith('**')
      const inner = bold ? m[0].slice(2, -2) : m[0].slice(1, -1)
      children.push({ _type: 'span', _key: `${key}s${n++}`, text: inner, marks: [...extra, bold ? 'strong' : 'em'] })
      i = m.index! + m[0].length
    }
    if (i < raw.length) children.push({ _type: 'span', _key: `${key}s${n++}`, text: raw.slice(i), marks: extra })
  }
  for (const m of text.matchAll(linkRe)) {
    if (m.index! > last) pushText(text.slice(last, m.index))
    const defKey = `${key}l${markDefs.length}`
    markDefs.push({ _type: 'link', _key: defKey, href: m[2] })
    pushText(m[1], [defKey])
    last = m.index! + m[0].length
  }
  if (last < text.length) pushText(text.slice(last))
  if (children.length === 0) children.push({ _type: 'span', _key: `${key}s0`, text: '', marks: [] })
  return { children, markDefs }
}

export function markdownToPortableText(md: string, prefix = 'b'): Array<PTBlock | PTImage> {
  const blocks: Array<PTBlock | PTImage> = []
  const paragraphs = md.trim().split(/\n\s*\n/)
  let k = 0
  for (const para of paragraphs) {
    const lines = para.split('\n').map((l) => l.trim()).filter(Boolean)
    const isList = lines.every((l) => /^(-|\d+\.)\s+/.test(l))
    if (isList) {
      for (const line of lines) {
        const numbered = /^\d+\./.test(line)
        const key = `${prefix}${k++}`
        blocks.push({
          _type: 'block',
          _key: key,
          style: 'normal',
          listItem: numbered ? 'number' : 'bullet',
          level: 1,
          ...parseInline(line.replace(/^(-|\d+\.)\s+/, ''), key),
        })
      }
      continue
    }
    const text = lines.join(' ')
    const key = `${prefix}${k++}`
    const img = text.match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/)
    if (img) {
      blocks.push({ _type: 'image', _key: key, alt: img[1], src: img[2], ...(img[3] ? { caption: img[3] } : {}) })
      continue
    }
    let style = 'normal'
    let body = text
    if (text.startsWith('### ')) { style = 'h3'; body = text.slice(4) }
    else if (text.startsWith('## ')) { style = 'h2'; body = text.slice(3) }
    else if (text.startsWith('> ')) { style = 'blockquote'; body = text.slice(2) }
    blocks.push({ _type: 'block', _key: key, style, ...parseInline(body, key) })
  }
  return blocks
}
