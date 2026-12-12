import { supabaseServer } from '@/lib/supabase'

// Records an admin action. Never blocks or breaks the action if logging fails.
export async function logAudit(action: string, section: string, itemId: string, title?: string | null) {
  try {
    const sb = supabaseServer()
    const { data: { user } } = await sb.auth.getUser()
    await sb.from('audit_log').insert({ actor_email: user?.email ?? null, action, section, item_id: itemId, title: title ?? null })
  } catch {}
}
