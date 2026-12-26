import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import { fetchInventoryTables, fetchTableRows } from '../lib/api'
import type { InventoryTable } from '../types'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { tableConfig, fieldLabels } from './table-config'

type Row = Record<string, unknown>
const HIDDEN =
  /^(id|.*_id|created_at|updated_at|external_id|confidence.*|match_.*|sources_used|source_subject|source_date)$/

function pick(row: Row, fields?: string[]): string | null {
  for (const f of fields ?? []) {
    const v = row[f]
    if (v !== null && v !== undefined && String(v).trim()) {
      return String(v)
    }
  }
  return null
}
function heuristic(row: Row, names: string[]): string | null {
  return pick(
    row,
    Object.keys(row).filter((k) => names.some((n) => k.includes(n))),
  )
}
function formatValue(key: string, value: unknown, row: Row): string {
  if (value === null || value === undefined) {
    return '–'
  }
  if (typeof value === 'boolean') {
    return value ? 'Ja' : 'Nei'
  }
  if (key === 'price' || key === 'total' || key === 'remaining_amount') {
    const cur = String(row.currency ?? 'NOK')
    return `${Number(value).toLocaleString('nb-NO')} ${cur === 'NOK' ? 'kr' : cur}`
  }
  if (key === 'duration_ms') {
    const s = Math.round(Number(value) / 1000)
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }
  if (/_at$|_date$/.test(key)) {
    const d = new Date(String(value))
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('nb-NO')
    }
  }
  if (Array.isArray(value)) {
    return value.join(', ')
  }
  return String(value)
}

function EntityCard({
  table,
  row,
  onOpen,
}: {
  table: string
  row: Row
  onOpen: () => void
}) {
  const cfg = tableConfig[table]
  const title =
    pick(row, cfg?.title) ??
    heuristic(row, ['title', 'name', 'service', 'domain']) ??
    'Uten tittel'
  const subtitle = (cfg?.subtitle ?? [])
    .map((f) => pick(row, [f]))
    .filter(Boolean)
    .join(' · ')
  const image =
    pick(row, cfg?.image) ??
    heuristic(row, ['image', 'cover', 'poster', 'photo', 'picture', 'header'])
  const description =
    pick(row, cfg?.description) ?? heuristic(row, ['description', 'overview', 'notes'])
  const meta = (
    cfg?.meta ??
    Object.keys(row)
      .filter((k) => !HIDDEN.test(k))
      .slice(0, 3)
  )
    .filter((f) => row[f] !== null && row[f] !== undefined && String(row[f]).trim())
    .slice(0, 4)
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-11 flex-col overflow-hidden rounded-lg border bg-card text-left focus-visible:ring-2 focus-visible:ring-ring"
    >
      {image && /^https?:\/\//.test(image) ? (
        <img src={image} alt="" loading="lazy" className="card-media" />
      ) : (
        <span
          aria-hidden="true"
          className="card-media flex items-center justify-center bg-muted text-2xl font-semibold text-muted-foreground"
        >
          {title.slice(0, 1).toUpperCase()}
        </span>
      )}
      <span className="flex flex-col gap-1 p-3">
        <span className="font-medium text-balance">{title}</span>
        {subtitle ? <span className="text-sm text-muted-foreground">{subtitle}</span> : null}
        {description ? (
          <span className="line-clamp-2 text-sm text-pretty text-muted-foreground">{description}</span>
        ) : null}
        {meta.length ? (
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {meta.map((f) => (
              <span key={f}>
                {fieldLabels[f] ?? f}: {formatValue(f, row[f], row)}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </button>
  )
}

export function TablesScreen({ refreshToken = 0 }: { refreshToken?: number }) {
  const [tables, setTables] = useState<InventoryTable[]>([])
  const [query, setQuery] = useState('')
  const [rowQuery, setRowQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('tabell'),
  )
  const [rows, setRows] = useState<Row[]>([])
  const [page, setPage] = useState(0)
  const [tableMessage, setTableMessage] = useState('')
  const [rowMessage, setRowMessage] = useState('')
  const [loadingTables, setLoadingTables] = useState(true)
  const [loadingRows, setLoadingRows] = useState(false)
  const [retryToken, setRetryToken] = useState(0)
  const [detail, setDetail] = useState<Row | null>(null)

  useEffect(() => {
    let active = true
    setLoadingTables(true)
    setTableMessage('')
    void fetchInventoryTables()
      .then(({ data, error }) => {
        if (!active) {
          return
        }
        if (error) {
          setTableMessage('Kunne ikke hente tabeller. Prøv å oppdatere.')
        }
        else {
          setTables((data ?? []) as InventoryTable[])
        }
      })
      .catch(() => {
        if (active) {
          setTableMessage('Kunne ikke hente tabeller. Kontroller tilkoblingen og prøv igjen.')
        }
      })
      .finally(() => {
        if (active) {
          setLoadingTables(false)
        }
      })
    return () => {
      active = false
    }
  }, [refreshToken, retryToken])

  useEffect(() => {
    if (!selected) {
      return
    }
    const url = new URL(window.location.href)
    url.searchParams.set('tabell', selected)
    window.history.replaceState(null, '', url)
    let active = true
    setLoadingRows(true)
    setRowMessage('')
    const t = setTimeout(() => {
      void fetchTableRows(selected, page, rowQuery)
        .then(({ data, error }) => {
          if (!active) {
            return
          }
          if (error) {
            setRowMessage('Kunne ikke hente innhold. Prøv igjen.')
          }
          else {
            setRows((data ?? []) as Row[])
          }
        })
        .catch(() => {
          if (active) {
            setRowMessage('Kunne ikke hente innhold. Kontroller tilkoblingen og prøv igjen.')
          }
        })
        .finally(() => {
          if (active) {
            setLoadingRows(false)
          }
        })
    }, 250)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [selected, page, rowQuery, refreshToken, retryToken])

  const visible = useMemo(
    () =>
      tables.filter(
        (t) =>
          (tableConfig[t.table_name]?.label ?? t.table_name)
            .toLowerCase()
            .includes(query.toLowerCase()) || t.table_name.includes(query.toLowerCase()),
      ),
    [tables, query],
  )
  const label = selected ? (tableConfig[selected]?.label ?? selected) : ''

  if (selected) {
    return (
      <section aria-label={label}>
        <Button variant="ghost" className="min-h-11" onClick={() => setSelected(null)}>
          <ArrowLeft aria-hidden="true" /> Alle kategorier
        </Button>
        <h2 className="mt-2 text-lg font-semibold">{label}</h2>
        <div className="relative mt-3">
          <Search aria-hidden="true" className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label={`Søk i ${label}`}
            placeholder={`Søk i ${label.toLowerCase()}`}
            className="min-h-11 pl-9"
            value={rowQuery}
            onChange={(e) => {
              setRowQuery(e.target.value)
              setPage(0)
            }}
          />
        </div>
        {loadingRows ? (
          <div
            role="status"
            aria-label="Laster innhold"
            className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} aria-hidden="true" className="min-h-36 rounded-lg bg-muted" />
            ))}
          </div>
        ) : rowMessage ? (
          <div className="mt-4 flex flex-wrap items-center gap-3" role="alert">
            <p>{rowMessage}</p>
            <Button
              variant="outline"
              className="min-h-11"
              onClick={() => setRetryToken((value) => value + 1)}
            >
              Prøv igjen
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p className="py-6 text-muted-foreground">Ingen treff.</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {rows.map((row, i) => (
              <EntityCard
                key={String(row.id ?? i)}
                table={selected}
                row={row}
                onOpen={() => setDetail(row)}
              />
            ))}
          </div>
        )}
        <nav aria-label="Sider" className="mt-4 flex justify-between">
          <Button
            variant="outline"
            className="min-h-11"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            Forrige
          </Button>
          <span className="self-center text-sm text-muted-foreground">Side {page + 1}</span>
          <Button
            variant="outline"
            className="min-h-11"
            disabled={rows.length < 50}
            onClick={() => setPage(page + 1)}
          >
            Neste
          </Button>
        </nav>
        <Dialog
          open={detail !== null}
          onOpenChange={(open) => {
            if (!open) {
              setDetail(null)
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {detail
                  ? (pick(detail, tableConfig[selected]?.title) ?? heuristic(detail, ['title', 'name']) ?? label)
                  : label}
              </DialogTitle>
            </DialogHeader>
            {detail ? (
              <dl className="grid gap-2 text-sm">
                {Object.entries(detail)
                  .filter(([k, v]) => !HIDDEN.test(k) && v !== null && v !== undefined && String(v).trim())
                  .map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">{fieldLabels[k] ?? k}</dt>
                      <dd className="max-w-64 text-right break-words">
                        {/^https?:\/\//.test(String(v)) && !/image|cover|photo|picture/.test(k) ? (
                          <a
                            className="text-accent-text underline"
                            href={String(v)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Åpne lenke
                          </a>
                        ) : (
                          formatValue(k, v, detail)
                        )}
                      </dd>
                    </div>
                  ))}
              </dl>
            ) : null}
          </DialogContent>
        </Dialog>
      </section>
    )
  }

  return (
    <section aria-label="Tabeller">
      <div className="relative">
        <Search aria-hidden="true" className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Søk kategori"
          placeholder="Søk kategori"
          className="min-h-11 pl-9"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {loadingTables ? (
        <p role="status" className="mt-4 text-muted-foreground">
          Laster tabeller …
        </p>
      ) : tableMessage ? (
        <div className="mt-4 flex flex-wrap items-center gap-3" role="alert">
          <p>{tableMessage}</p>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => setRetryToken((value) => value + 1)}
          >
            Prøv igjen
          </Button>
        </div>
      ) : (
        <ul className="mt-2 divide-y">
          {visible.map((t) => (
            <li key={t.table_name}>
              <button
                type="button"
                className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-left"
                onClick={() => {
                  setSelected(t.table_name)
                  setPage(0)
                  setRowQuery('')
                }}
              >
                <span className="font-medium">{tableConfig[t.table_name]?.label ?? t.table_name}</span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {t.row_count.toLocaleString('nb-NO')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
