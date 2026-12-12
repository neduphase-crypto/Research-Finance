import Link from 'next/link'
import Files from '@/components/Files'

export default function Library() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">Files & media library</h1>
      <Files />
    </div>
  )
}
