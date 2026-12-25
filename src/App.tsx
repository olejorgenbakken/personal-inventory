import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  AlertCircle,
  Check,
  Clock3,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { ApprovedType, DashboardOverview, ReviewItem, ReviewStatus } from './types'
import { QUEUE_PAGE_SIZE, decideReview, fetchDashboardOverview, fetchReviewQueue } from './lib/api'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type Filter = 'pending' | 'approved' | 'rejected' | 'deferred' | 'all'
const labels: Record<ApprovedType, string> = { travel: 'Reise', ticket: 'Billett', subscription: 'Abonnement' }
const filterLabels: Record<Filter, string> = {
  pending: 'Til vurdering',
  approved: 'Godkjent',
  rejected: 'Avvist',
  deferred: 'Senere',
  all: 'Alle',
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-1 text-[15px] font-semibold tracking-tight">
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
      >
        P
      </span>
      <span>
        personal<span className="font-normal text-muted-foreground">inventory</span>
      </span>
    </div>
  )
}
function Spinner() {
  return (
    <span role="status" aria-label="Laster">
      <Loader2 aria-hidden="true" className="size-6 animate-spin text-muted-foreground" />
    </span>
  )
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [items, setItems] = useState<ReviewItem[]>([])
  const [filter, setFilter] = useState<Filter>('pending')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(false)
  const [apiReady, setApiReady] = useState(false)
  const [apiMessage, setApiMessage] = useState('')
  const [selected, setSelected] = useState<ReviewItem | null>(null)
  const [kind, setKind] = useState<ApprovedType>('travel')
  const [note, setNote] = useState('')
  const [view, setView] = useState<'dashboard' | 'exceptions'>(() =>
    window.location.hash === '#exceptions' ? 'exceptions' : 'dashboard',
  )
  const [overview, setOverview] = useState<DashboardOverview | null>(null)
  const [overviewMessage, setOverviewMessage] = useState('')

  useEffect(() => {
    const syncView = () => setView(window.location.hash === '#exceptions' ? 'exceptions' : 'dashboard')
    window.addEventListener('hashchange', syncView)
    return () => window.removeEventListener('hashchange', syncView)
  }, [])

  useEffect(() => {
    if (!supabase) {
      setChecking(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, value) => setSession(value))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(0)
    }, 300)
    return () => clearTimeout(t)
  }, [search])
  const loadQueue = useCallback(async () => {
    if (!supabase || !session) return
    setLoading(true)
    const { data, error: rpcError } = await fetchReviewQueue(filter, debouncedSearch, page)
    if (rpcError) {
      setApiReady(false)
      setApiMessage(
        'Review-API-et er ikke klart. Ingen direkte tilgang til private tabeller blir forsøkt. ' + rpcError.message,
      )
      setItems([])
    } else {
      setApiReady(true)
      setApiMessage('')
      setItems((data ?? []) as ReviewItem[])
    }
    setLoading(false)
  }, [filter, debouncedSearch, page, session])

  useEffect(() => {
    void loadQueue()
  }, [loadQueue])
  useEffect(() => {
    if (!supabase || !session) return
    void fetchDashboardOverview().then(({ overview: data, error: rpcError }) => {
      if (rpcError) {
        setOverview(null)
        setOverviewMessage(
          'Oversikts-API-et er ikke aktivert ennå. Bakgrunnsdata vises når dashboard_overview er på plass.',
        )
      } else {
        setOverview(data)
        setOverviewMessage('')
      }
    })
  }, [session])

  async function signIn(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setError('')
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
    })
    if (authError) setError(authError.message)
    else setSent(true)
  }

  async function signInWithProvider(provider: 'google' | 'github') {
    if (!supabase) return
    setError('')
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    })
    if (authError) setError(authError.message)
  }

  async function decide(decision: ReviewStatus) {
    if (!supabase || !selected) return
    setError('')
    const { error: rpcError } = await decideReview(selected.inbox_id, decision, kind, note.trim())
    if (rpcError) {
      setError(rpcError.message)
      return
    }
    setSelected(null)
    setNote('')
    await loadQueue()
  }

  if (!isSupabaseConfigured)
    return (
      <main className="grid min-h-screen place-items-center p-5">
        <Card className="w-full max-w-md">
          <CardHeader className="gap-6">
            <Brand />
            <div className="flex flex-col gap-2">
              <CardTitle className="text-2xl">Konfigurer Supabase</CardTitle>
              <CardDescription>
                Legg Supabase URL og publishable key i .env.local. Ikke bruk secret- eller service-role-nøkkel i
                frontend.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      </main>
    )
  if (checking)
    return (
      <main className="grid min-h-screen place-items-center">
        <Spinner />
      </main>
    )
  if (!session)
    return (
      <main className="grid min-h-screen place-items-center p-5">
        <Card className="w-full max-w-md">
          <CardHeader className="gap-8">
            <Brand />
            <div className="flex flex-col gap-2">
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight">Alt ditt, samlet.</h1>
              <CardDescription>
                Logg inn med Google, GitHub eller en engangslenke. Inventaret oppdateres i bakgrunnen. Du varsles bare
                om unntak.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {sent ? (
              <Alert variant="success" role="status">
                <Mail aria-hidden="true" className="size-4" />
                <AlertTitle>Innloggingslenke sendt. Sjekk e-posten din.</AlertTitle>
              </Alert>
            ) : (
              <form onSubmit={signIn} className="flex flex-col gap-3">
                <Label htmlFor="email">E-postadresse</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="deg@eksempel.no"
                  autoComplete="email"
                />
                <Button type="submit" className="w-full">
                  Send innloggingslenke
                </Button>
              </form>
            )}
            <div className="flex items-center gap-3" aria-hidden="true">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">eller</span>
              <Separator className="flex-1" />
            </div>
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => void signInWithProvider('google')}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
                  />
                  <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.4a12 12 0 0 0 0 11l4-3.1Z" />
                  <path
                    fill="#EA4335"
                    d="M12 4.7c1.8 0 3 .8 3.7 1.4l2.8-2.8A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.4 6.5l4 3.1C6.3 6.8 8.9 4.7 12 4.7Z"
                  />
                </svg>
                Fortsett med Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => void signInWithProvider('github')}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
                  <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.3 2.9.2 3.2.8.8 1.2 1.9 1.2 3.1 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z" />
                </svg>
                Fortsett med GitHub
              </Button>
            </div>
            {error && (
              <p className="text-sm text-destructive-text" role="alert">
                {error}
              </p>
            )}
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="size-3.5" /> Autentisering via Supabase
            </p>
          </CardContent>
        </Card>
      </main>
    )

  return (
    <div className="grid min-h-screen min-w-0 md:grid-cols-[245px_1fr]">
      <aside className="flex min-w-0 flex-col border-b bg-card p-4 md:border-b-0 md:border-r md:px-4 md:py-6">
        <Brand />
        <nav aria-label="Hovedmeny" className="mt-4 flex gap-2 md:mt-0 md:flex-col">
          {(
            [
              ['dashboard', 'Oversikt', LayoutDashboard],
              ['exceptions', 'Unntak', Inbox],
            ] as const
          ).map(([v, label, Icon]) => (
            <a
              key={v}
              href={`#${v}`}
              aria-current={view === v ? 'page' : undefined}
              className={cn(
                'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring md:flex-none md:justify-start md:gap-2.5 md:px-3',
                view === v ? 'bg-accent-soft text-accent-text' : 'text-muted-foreground hover:bg-card',
              )}
            >
              <Icon aria-hidden="true" className="size-4" /> {label}
            </a>
          ))}
        </nav>
        <div className="mt-auto hidden md:block">
          <Separator className="mb-4" />
          <span className="mb-2 block break-all px-1 font-mono text-xs text-muted-foreground">
            {session.user.email}
          </span>
          <Button variant="ghost" size="sm" onClick={() => void supabase?.auth.signOut()}>
            <LogOut aria-hidden="true" className="size-4" /> Logg ut
          </Button>
        </div>
      </aside>

      <main className="mx-auto w-full min-w-0 max-w-[960px] px-4 py-6 sm:px-5 sm:py-8 md:px-6 md:py-10">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
              {view === 'dashboard' ? 'Oversikt' : 'Unntak som trenger deg'}
            </h1>
          </div>
          <Button
            variant="outline"
            size="icon"
            aria-label="Oppdater køen"
            title="Oppdater køen"
            onClick={() => void loadQueue()}
            disabled={loading}
          >
            <RefreshCw aria-hidden="true" className={cn('size-4', loading && 'animate-spin')} />
          </Button>
        </header>

        {view === 'dashboard' ? (
          <section aria-label="Oversikt" className="mt-6 flex flex-col gap-6">
            <p className="max-w-xl text-sm text-muted-foreground">
              Det aller meste skjer i bakgrunnen — synk, klassifisering og oppdateringer. Her ser du status; bare lav
              sikkerhet og unntak krever deg.
            </p>
            {overviewMessage && (
              <Alert role="status">
                <AlertCircle aria-hidden="true" className="size-5" />
                <div>
                  <AlertTitle>Bakgrunnsdata ikke koblet til ennå</AlertTitle>
                  <AlertDescription>{overviewMessage}</AlertDescription>
                </div>
              </Alert>
            )}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {(
                [
                  ['Kontoer', overview?.accounts],
                  ['Abonnementer', overview?.subscriptions],
                  ['Spill', overview?.games],
                  ['Strømming', overview?.streaming],
                  ['Konkurranser', overview?.competitions],
                  ['Unntak', overview?.exceptions],
                ] as const
              ).map(([label, value]) => (
                <Card key={label} className="px-4 py-4 shadow-none">
                  <span className="block text-sm text-muted-foreground">{label}</span>
                  <strong className="font-mono text-3xl font-semibold">{value ?? '—'}</strong>
                </Card>
              ))}
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              <Card className="px-4 py-4 shadow-none">
                <h2 className="text-sm font-semibold">Siste bakgrunnsaktivitet</h2>
                {overview?.recent_activity?.length ? (
                  <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                    {overview.recent_activity.map((a, i) => (
                      <li key={i} className="flex justify-between gap-3">
                        <span>{a.label}</span>
                        {a.at && (
                          <time className="font-mono text-xs">{new Date(a.at).toLocaleDateString('nb-NO')}</time>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">Ingen aktivitet rapportert ennå.</p>
                )}
              </Card>
              <Card className="px-4 py-4 shadow-none">
                <h2 className="text-sm font-semibold">Trenger oppmerksomhet</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {overview?.exceptions
                    ? `${overview.exceptions} unntak venter på en beslutning.`
                    : 'Ingenting krever deg akkurat nå.'}
                </p>
                <a
                  href="#exceptions"
                  className="mt-3 inline-flex min-h-11 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-soft hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Se unntak
                </a>
              </Card>
            </div>
          </section>
        ) : (
          <>
            <section className="my-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  Bare lav sikkerhet og unntak havner her. Alt annet håndteres automatisk i bakgrunnen.
                </p>
                <span className="flex items-center gap-1.5 text-xs font-medium text-success">
                  <ShieldCheck aria-hidden="true" className="size-3.5" /> Kun metadata · Ingen e-postinnhold eller
                  vedlegg
                </span>
              </div>
              <p className="shrink-0 text-sm text-muted-foreground">Side {page + 1}</p>
            </section>

            <section className="flex flex-col gap-3 border-b pb-3 lg:flex-row lg:items-center lg:justify-between">
              <NativeSelect
                className="lg:hidden"
                aria-label="Filtrer køen"
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value as Filter)
                  setPage(0)
                }}
              >
                {Object.entries(filterLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
              <Tabs
                className="hidden lg:flex"
                value={filter}
                onValueChange={(value) => {
                  setFilter(value as Filter)
                  setPage(0)
                }}
              >
                <TabsList aria-label="Filtrer køen">
                  {(Object.keys(filterLabels) as Filter[]).map((f) => (
                    <TabsTrigger key={f} value={f}>
                      {filterLabels[f]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              <div className="relative w-full min-w-0 lg:w-64">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Label className="sr-only" htmlFor="search">
                  Søk avsender eller emne
                </Label>
                <Input
                  id="search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Søk avsender eller emne"
                  className="pl-9"
                />
              </div>
            </section>

            {!apiReady ? (
              <Alert className="mt-6" role="alert">
                <AlertCircle aria-hidden="true" className="size-5 text-destructive-text" />
                <div className="flex flex-col gap-1.5">
                  <AlertTitle>Kan ikke hente gjennomgangskøen</AlertTitle>
                  <AlertDescription>{apiMessage || 'Kobler til gjennomgangskøen …'}</AlertDescription>
                  <AlertDescription>
                    Kontroller at RPC-ene er tilgjengelige for den innloggede, autoriserte kontoen. Frontend forsøker
                    aldri direkte tilgang til private tabeller.
                  </AlertDescription>
                </div>
              </Alert>
            ) : (
              <section aria-label="Gjennomgangskø" className="mt-2">
                {loading ? (
                  <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                    <Spinner />
                    Laster køen …
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex min-h-56 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
                    <Inbox aria-hidden="true" className="size-7" />
                    <b className="text-foreground">Ingen treff</b>
                    <span>Det er ingen elementer i dette filteret.</span>
                  </div>
                ) : (
                  items.map((item) => (
                    <button
                      type="button"
                      key={item.inbox_id}
                      onClick={() => {
                        setSelected(item)
                        setKind(item.approved_type ?? 'travel')
                      }}
                      className="flex min-h-11 w-full items-center gap-3.5 border-b px-3 py-4 text-left transition-colors hover:bg-card focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Mail aria-hidden="true" className="size-[18px] shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                          <b className="truncate text-sm font-medium">{item.sender || 'Ukjent avsender'}</b>
                          <time className="self-start font-mono text-xs text-muted-foreground sm:shrink-0">
                            {item.received_at ? new Date(item.received_at).toLocaleDateString('nb-NO') : ''}
                          </time>
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                          {item.subject || '(Uten emne)'}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2">
                          <Badge variant="outline">{item.classification || 'Uklassifisert'}</Badge>
                          {item.confidence != null && (
                            <span className="font-mono text-xs text-muted-foreground">
                              {Math.round(item.confidence * 100)} % sikkerhet
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </section>
            )}
            {apiReady && (
              <nav aria-label="Sider" className="mt-4 flex items-center justify-between">
                <Button variant="outline" disabled={page === 0 || loading} onClick={() => setPage((p) => p - 1)}>
                  Forrige
                </Button>
                <span className="text-xs text-muted-foreground">Side {page + 1}</span>
                <Button
                  variant="outline"
                  disabled={items.length < QUEUE_PAGE_SIZE || loading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Neste
                </Button>
              </nav>
            )}
          </>
        )}
        <footer className="mt-10 flex flex-wrap justify-between gap-3 text-xs text-muted-foreground">
          <span>
            <span aria-hidden="true" className="mr-1.5 inline-block size-1.5 rounded-full bg-success align-middle" />
            Gmail-synkronisering styres separat
          </span>
          <span className="font-mono">Metadata review · v0.1</span>
        </footer>
      </main>

      <Dialog
        open={selected != null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        {selected && (
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Vurder e-post</DialogTitle>
              <DialogDescription className="sr-only">
                Vurder e-postmetadata og godkjenn, avvis eller utsett.
              </DialogDescription>
            </DialogHeader>
            <div>
              <Detail label="Avsender" value={selected.sender || 'Ukjent'} />
              <Detail label="Emne" value={selected.subject || '(Uten emne)'} />
              <Detail
                label="Mottatt"
                value={selected.received_at ? new Date(selected.received_at).toLocaleString('nb-NO') : 'Ukjent'}
              />
              <Detail
                label="Klassifisering"
                value={
                  (selected.classification || 'Uklassifisert') +
                  (selected.confidence == null ? '' : ' · ' + Math.round(selected.confidence * 100) + ' %')
                }
                note={selected.rationale}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="kind">Type ved godkjenning</Label>
              <NativeSelect id="kind" value={kind} onChange={(e) => setKind(e.target.value as ApprovedType)}>
                {Object.entries(labels).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="note">Notat (valgfritt)</Label>
              <Textarea
                id="note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Begrunn vurderingen …"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive-text" role="alert">
                {error}
              </p>
            )}
            <DialogFooter className="sm:justify-stretch [&>*]:flex-1">
              <Button variant="destructive" onClick={() => void decide('rejected')}>
                <X aria-hidden="true" className="size-4" /> Avvis
              </Button>
              <Button variant="secondary" onClick={() => void decide('deferred')}>
                <Clock3 aria-hidden="true" className="size-4" /> Senere
              </Button>
              <Button onClick={() => void decide('approved')}>
                <Check aria-hidden="true" className="size-4" /> Godkjenn
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

function Detail({ label, value, note }: { label: string; value: string; note?: string | null }) {
  return (
    <div className="border-b py-3">
      <span className="block text-sm text-muted-foreground">{label}</span>
      <b className="mt-1.5 block break-words text-sm font-medium">{value}</b>
      {note && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{note}</p>}
    </div>
  )
}
