import { isSupabaseConfigured, supabase } from './supabase'
import type { AuthSession } from './supabase'

export type { AuthSession } from './supabase'
import type { ApprovedType, DashboardOverview, ReviewItem, ReviewStatus } from '../types'

// Thin RPC client only. All aggregation, classification, filtering, search,
// sorting and pagination happen in Supabase (see docs/ARCHITECTURE.md).
// The frontend passes user intent as parameters and renders what returns.
export const QUEUE_PAGE_SIZE = 50
export { isSupabaseConfigured }

export function getAuthSession() {
  return getSupabase().auth.getSession()
}

export function subscribeToAuthState(onSession: (session: AuthSession | null) => void) {
  return getSupabase().auth.onAuthStateChange((_event, session) => onSession(session))
}

export function requestSignInLink(email: string, redirectTo: string) {
  return getSupabase().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
  })
}

export function signInWithProvider(provider: 'google' | 'github', redirectTo: string) {
  return getSupabase().auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  })
}

export function signOut() {
  return getSupabase().auth.signOut()
}

function getSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured')
  }
  return supabase
}

export async function fetchReviewQueue(filter: string, search: string, page: number) {
  return getSupabase().rpc('review_gmail_queue', {
    p_status: filter,
    p_search: search || null,
    p_limit: QUEUE_PAGE_SIZE,
    p_offset: page * QUEUE_PAGE_SIZE,
  })
}
export async function fetchDashboardOverview() {
  const { data, error } = await getSupabase().rpc('dashboard_overview')
  return { overview: (Array.isArray(data) ? data[0] : data) as DashboardOverview | null, error }
}
export async function decideReview(inboxId: string, decision: ReviewStatus, kind: ApprovedType, note: string) {
  return getSupabase().rpc('decide_gmail_review', {
    p_inbox_id: inboxId,
    p_decision: decision,
    p_approved_type: decision === 'approved' ? kind : null,
    p_note: note || null,
  })
}
export type { ReviewItem }
export async function fetchInventoryTables() {
  return getSupabase().rpc('inventory_tables')
}
export async function fetchTableRows(table: string, page: number, search = '') {
  return getSupabase().rpc('table_rows', { p_table: table, p_limit: 50, p_offset: page * 50, p_search: search || null })
}
