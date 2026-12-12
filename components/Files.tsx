'use client'
import { useCallback, useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { kind, publicUrl } from '@/lib/files'

type Doc = { id: string; path: string; description: string | null; is_private: boolean }
type Props = { section?: string; contentId?: string; table?: string; canCover?: boolean }

export default function Files({ section, contentId, table, canCover }: Props) {
  const [sb] = useState(() => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!))
  const [docs, setDocs] = useState<Doc[]>([])
  const [priv, setPriv] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    let q = sb.from('documents').select('id,path,description,is_private').order('created_at', { ascending: false })
    if (section && contentId) q = q.eq('content_type', section).eq('content_id', contentId)
    const { data, error } = await q
    if (error) setMsg(error.message)
    else setDocs((data ?? []) as Doc[])
  }, [sb, section, contentId])
  useEffect(() => { load() }, [load])

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true); setMsg('')
    for (const f of Array.from(files)) {
      const path = `${section ?? 'library'}/${contentId ?? 'misc'}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const up = await sb.storage.from(priv ? 'private-files' : 'public-files').upload(path, f)
      if (up.error) { setMsg(`${f.name}: ${up.error.message}`); continue }
      const ins = await sb.from('documents').insert({ path, description: f.name, content_type: section ?? null, content_id: contentId ?? null, is_private: priv })
      if (ins.error) setMsg(ins.error.message)
    }
    setBusy(false); load()
  }
  async function open(d: Doc) {
    if (!d.is_private) { window.open(publicUrl(d.path), '_blank'); return }
    const { data } = await sb.storage.from('private-files').createSignedUrl(d.path, 300)
    if (data) window.open(data.signedUrl, '_blank')
  }
  async function remove(d: Doc) {
    if (!confirm('Delete this file?')) return
    await sb.storage.from(d.is_private ? 'private-files' : 'public-files').remove([d.path])
    await sb.from('documents').delete().eq('id', d.id)
    load()
  }
  async function cover(d: Doc) {
    if (!table || !contentId) return
    const { error } = await sb.from(table).update({ cover_url: publicUrl(d.path) }).eq('id', contentId)
    setMsg(error ? error.message : 'Cover image set.')
  }
  const btn = 'rounded border border-line px-3 py-1 text-sm'
  return (
    <div className="mt-8 rounded-xl border border-line bg-white p-5">
      <h2 className="font-serif text-xl">Files</h2>
      <p className="mt-1 text-sm text-grey">PDF, Excel, Word, images, video and other files, up to 50 MB each.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
        <input type="file" multiple disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        <label className="flex items-center gap-2"><input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} /> Private (admin only)</label>
        {busy && <span className="text-grey">Uploading...</span>}
      </div>
      {msg && <p role="alert" className="mt-3 text-sm text-neg">{msg}</p>}
      <ul className="mt-4 divide-y divide-line">
        {docs.length === 0 && <li className="py-3 text-sm text-grey">No files yet.</li>}
        {docs.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <span className="text-sm">{d.description ?? d.path} <span className="ml-2 font-mono text-xs text-grey">{d.is_private ? 'private' : 'public'}</span></span>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={() => open(d)}>Open</button>
              {!d.is_private && <button type="button" className={btn} onClick={() => { navigator.clipboard.writeText(publicUrl(d.path)); setMsg('Link copied.') }}>Copy link</button>}
              {canCover && !d.is_private && kind(d.path) === 'image' && <button type="button" className={btn} onClick={() => cover(d)}>Use as cover</button>}
              <button type="button" className={`${btn} border-neg text-neg`} onClick={() => remove(d)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
