import { Fragment, type ReactNode } from 'react'

const safe = (u: string) => /^(https?:\/\/|mailto:|\/(?!\/))/.test(u)

function inline(text: string): ReactNode[] {
  const parts = text.split(/(!\[[^\]]*\]\([^)\s]+\)|\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((p, i) => {
    const img = p.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
    if (img) return /^https:\/\//.test(img[2]) ? <img key={i} src={img[2]} alt={img[1]} className="my-4 rounded-xl" /> : null
    const link = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) return safe(link[2]) ? <a key={i} href={link[2]} rel="noopener noreferrer" className="text-goldtext underline">{link[1]}</a> : <Fragment key={i}>{link[1]}</Fragment>
    const bold = p.match(/^\*\*([^*]+)\*\*$/)
    if (bold) return <strong key={i}>{bold[1]}</strong>
    const em = p.match(/^\*([^*]+)\*$/)
    if (em) return <em key={i}>{em[1]}</em>
    const code = p.match(/^`([^`]+)`$/)
    if (code) return <code key={i} className="rounded bg-line px-1 font-mono text-sm">{code[1]}</code>
    return <Fragment key={i}>{p}</Fragment>
  })
}

// Small, safe Markdown renderer: builds React elements only (no raw HTML).
export default function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, '\n').split(/\n{2,}/).filter((b) => b.trim())
  return (
    <div className="space-y-4 leading-7">
      {blocks.map((b, i) => {
        const lines = b.split('\n')
        const h = b.match(/^(#{1,3})\s+(.+)$/)
        if (h) {
          const H = (['h2', 'h3', 'h4'] as const)[h[1].length - 1]
          return <H key={i} className="mt-6 font-serif text-2xl">{inline(h[2])}</H>
        }
        if (lines.every((l) => /^[-*]\s+/.test(l))) return <ul key={i} className="list-disc pl-6">{lines.map((l, j) => <li key={j}>{inline(l.replace(/^[-*]\s+/, ''))}</li>)}</ul>
        if (lines.every((l) => /^\d+\.\s+/.test(l))) return <ol key={i} className="list-decimal pl-6">{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\.\s+/, ''))}</li>)}</ol>
        if (lines.every((l) => /^>\s?/.test(l))) return <blockquote key={i} className="border-l-4 border-gold pl-4 text-grey">{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l.replace(/^>\s?/, ''))}</Fragment>)}</blockquote>
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>
      })}
    </div>
  )
}
