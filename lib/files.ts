export const ext = (p: string) => p.split('.').pop()?.toLowerCase() ?? ''
export const kind = (p: string) =>
  ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif'].includes(ext(p)) ? 'image'
  : ['mp4', 'webm', 'mov'].includes(ext(p)) ? 'video' : 'other'
export const publicUrl = (p: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-files/${p}`
