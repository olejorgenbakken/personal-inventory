import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AlertCircle, Check, Clock3, Inbox, LogOut, Mail, RefreshCw, Search, ShieldCheck, X } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { ApprovedType, ReviewItem, ReviewStatus } from './types'
import { Brand, Button, EmptyState, IconButton, Spinner } from './design/components'

type Filter = 'pending' | 'approved' | 'rejected' | 'deferred' | 'all'
const labels: Record<ApprovedType, string> = { travel: 'Reise', ticket: 'Billett', subscription: 'Abonnement' }

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [items, setItems] = useState<ReviewItem[]>([])
  const [filter, setFilter] = useState<Filter>('pending')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiReady, setApiReady] = useState(false)
  const [apiMessage, setApiMessage] = useState('')
  const [selected, setSelected] = useState<ReviewItem | null>(null)
  const [kind, setKind] = useState<ApprovedType>('travel')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!supabase) { setChecking(false); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false) })
    const { data } = supabase.auth.onAuthStateChange((_event, value) => setSession(value))
    return () => data.subscription.unsubscribe()
  }, [])

  const loadQueue = useCallback(async () => {
    if (!supabase || !session) return
    setLoading(true)
    const { data, error: rpcError } = await supabase.rpc('review_gmail_queue', {
      p_status: filter, p_search: search.trim() || null, p_limit: 50, p_offset: 0,
    })
    if (rpcError) {
      setApiReady(false)
      setApiMessage('Review-API-et er ikke klart. Ingen direkte tilgang til private tabeller blir forsøkt. ' + rpcError.message)
      setItems([])
    } else {
      setApiReady(true); setApiMessage(''); setItems((data ?? []) as ReviewItem[])
    }
    setLoading(false)
  }, [filter, search, session])

  useEffect(() => { void loadQueue() }, [loadQueue])

  async function signIn(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setError('')
    const { error: authError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: window.location.origin } })
    if (authError) setError(authError.message)
    else setSent(true)
  }

  async function decide(decision: ReviewStatus) {
    if (!supabase || !selected) return
    setError('')
    const { error: rpcError } = await supabase.rpc('decide_gmail_review', {
      p_inbox_id: selected.inbox_id, p_decision: decision,
      p_approved_type: decision === 'approved' ? kind : null, p_note: note.trim() || null,
    })
    if (rpcError) { setError(rpcError.message); return }
    setSelected(null); setNote(''); await loadQueue()
  }

  if (!isSupabaseConfigured) return <main className="center"><section className="auth-card"><Brand /><h1>Konfigurer Supabase</h1><p>Legg Supabase URL og publishable key i .env.local. Ikke bruk secret- eller service-role-nøkkel i frontend.</p></section></main>
  if (checking) return <main className="center"><Spinner/></main>
  if (!session) return <main className="center"><section className="auth-card"><Brand /><span className="eyebrow">PRIVAT ARBEIDSOMRÅDE</span><h1>Gå gjennom innboksen.</h1><p>Logg inn med en engangslenke. Denne arbeidsflaten viser kun e-postmetadata.</p>{sent ? <div className="notice" role="status"><Mail size={17}/> Innloggingslenke sendt. Sjekk e-posten din.</div> : <form onSubmit={signIn}><label htmlFor="email">E-postadresse</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="deg@eksempel.no" autoComplete="email"/><Button className="full">Send innloggingslenke</Button></form>}{error && <p className="error" role="alert">{error}</p>}<div className="auth-foot"><ShieldCheck size={15}/> Autentisering via Supabase</div></section></main>

  return <div className="layout">
    <aside className="sidebar"><Brand/><span className="side-label">ARBEIDSOMRÅDE</span><div className="nav active"><Inbox size={17}/> Gmail-gjennomgang</div><div className="side-bottom"><span className="account">{session.user.email}</span><Button variant="quiet" onClick={() => void supabase?.auth.signOut()}><LogOut size={15}/> Logg ut</Button></div></aside>
    <main className="content">
      <header><div><span className="eyebrow">PERSONLIG INVENTAR / E-POST</span><h1>Gmail-gjennomgang</h1></div><IconButton label="Oppdater køen" onClick={() => void loadQueue()} disabled={loading}><RefreshCw size={17} aria-hidden="true"/></IconButton></header>
      <section className="intro"><div><p>Vurder forslag basert på avsender, emne, dato og etiketter. Ingenting opprettes i inventaret før du godkjenner det.</p><span className="privacy"><ShieldCheck size={15}/> Kun metadata · Ingen e-postinnhold eller vedlegg</span></div><div className="stat"><span>VISTE TREFF</span><strong>{items.length}</strong></div></section>
      <section className="toolbar"><div className="tabs">{(['pending','approved','rejected','deferred','all'] as Filter[]).map(f => <button key={f} className={filter === f ? 'tab selected' : 'tab'} aria-pressed={filter === f} onClick={() => setFilter(f)}>{({pending:'Til vurdering',approved:'Godkjent',rejected:'Avvist',deferred:'Senere',all:'Alle'})[f]}</button>)}</div><div className="search"><Search size={15} aria-hidden="true"/><label className="sr-only" htmlFor="search">Søk avsender eller emne</label><input id="search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Søk avsender eller emne"/></div></section>
      {!apiReady ? <section className="api-state" role="alert"><AlertCircle size={22}/><div><h2>Kan ikke hente gjennomgangskøen</h2><p>{apiMessage || 'Kobler til gjennomgangskøen …'}</p><small>Kontroller at RPC-ene er tilgjengelige for den innloggede, autoriserte kontoen. Frontend forsøker aldri direkte tilgang til private tabeller.</small></div></section> : <section className="queue">{loading ? <div className="empty"><Spinner/>Laster køen …</div> : items.length === 0 ? <EmptyState icon={<Inbox size={28} aria-hidden="true"/>} title="Ingen treff">Det er ingen elementer i dette filteret.</EmptyState> : items.map(item => <button type="button" className="mail-row" key={item.inbox_id} onClick={() => {setSelected(item);setKind(item.approved_type ?? 'travel')}}><Mail size={18}/><div className="mail-info"><div><b>{item.sender || 'Ukjent avsender'}</b><time>{item.received_at ? new Date(item.received_at).toLocaleDateString('nb-NO') : ''}</time></div><p>{item.subject || '(Uten emne)'}</p><small>{item.classification || 'Uklassifisert'} {item.confidence == null ? '' : '· ' + Math.round(item.confidence * 100) + ' % sikkerhet'}</small></div></button>)}</section>}
      <footer><span>● Gmail-synkronisering styres separat</span><span>Metadata review · v0.1</span></footer>
    </main>
    {selected && <div className="backdrop" onMouseDown={e => {if(e.target === e.currentTarget)setSelected(null)}}><section className="panel" role="dialog" aria-modal="true" aria-label="Vurder e-post"><header><div><span className="eyebrow">MANUELL VURDERING</span><h2>Vurder e-post</h2></div><IconButton label="Lukk" onClick={() => setSelected(null)}><X size={18} aria-hidden="true"/></IconButton></header><Detail label="Avsender" value={selected.sender || 'Ukjent'}/><Detail label="Emne" value={selected.subject || '(Uten emne)'}/><Detail label="Mottatt" value={selected.received_at ? new Date(selected.received_at).toLocaleString('nb-NO') : 'Ukjent'}/><Detail label="Klassifisering" value={(selected.classification || 'Uklassifisert') + (selected.confidence == null ? '' : ' · ' + Math.round(selected.confidence * 100) + ' %')} note={selected.rationale}/><label htmlFor="kind">Type ved godkjenning</label><select id="kind" value={kind} onChange={e => setKind(e.target.value as ApprovedType)}>{Object.entries(labels).map(([key,value]) => <option key={key} value={key}>{value}</option>)}</select><label htmlFor="note">Notat (valgfritt)</label><textarea id="note" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Begrunn vurderingen …"/>{error && <p className="error" role="alert">{error}</p>}<div className="actions"><Button variant="danger" onClick={() => void decide('rejected')}><X size={15}/> Avvis</Button><Button variant="secondary" onClick={() => void decide('deferred')}><Clock3 size={15}/> Senere</Button><Button variant="primary" onClick={() => void decide('approved')}><Check size={15}/> Godkjenn</Button></div></section></div>}
  </div>
}

function Detail({label,value,note}:{label:string;value:string;note?:string|null}){return <div className="detail"><span>{label}</span><b>{value}</b>{note && <p>{note}</p>}</div>}
