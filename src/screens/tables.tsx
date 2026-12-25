import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import { fetchInventoryTables, fetchTableRows } from '../lib/api'
import type { InventoryTable } from '../types'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'

export function TablesScreen() {
  const [tables, setTables] = useState<InventoryTable[]>([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('tabell'),
  )
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [page, setPage] = useState(0)
  const [message, setMessage] = useState('')

  useEffect(() => {
    void fetchInventoryTables().then(({ data, error }) => {
      if (error) setMessage('Kunne ikke hente tabeller.')
      else setTables((data ?? []) as InventoryTable[])
    })
  }, [])

  useEffect(() => {
    if (!selected) return
    const url = new URL(window.location.href)
    url.searchParams.set('tabell', selected)
    window.history.replaceState(null, '', url)
    void fetchTableRows(selected, page).then(({ data, error }) => {
      if (error) setMessage('Kunne ikke hente rader.')
      else setRows((data ?? []) as Record<string, unknown>[])
    })
  }, [selected, page])

  const visible = useMemo(
    () => tables.filter((t) => t.table_name.toLowerCase().includes(query.toLowerCase())),
    [tables, query],
  )
  const columns = useMemo(() => (rows[0] ? Object.keys(rows[0]).slice(0, 8) : []), [rows])

  if (selected) {
    return (
      <section aria-label={`Tabell ${selected}`}>
        <Button variant="ghost" className="min-h-11" onClick={() => setSelected(null)}>
          <ArrowLeft aria-hidden="true" /> Alle tabeller
        </Button>
        <h2 className="mt-2 text-lg font-semibold">{selected}</h2>
        {message ? <p role="status">{message}</p> : null}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} className="border-b px-2 py-2 font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b">
                  {columns.map((c) => (
                    <td key={c} className="max-w-56 truncate px-2 py-2 text-muted-foreground">
                      {row[c] == null ? '–' : String(row[c])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="py-6 text-muted-foreground">Ingen rader.</p> : null}
        </div>
        <nav aria-label="Sider" className="mt-4 flex justify-between">
          <Button variant="outline" className="min-h-11" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Forrige
          </Button>
          <span className="self-center text-sm text-muted-foreground">Side {page + 1}</span>
          <Button variant="outline" className="min-h-11" disabled={rows.length < 50} onClick={() => setPage(page + 1)}>
            Neste
          </Button>
        </nav>
      </section>
    )
  }

  return (
    <section aria-label="Tabeller">
      <div className="relative">
        <Search aria-hidden="true" className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Søk tabell"
          placeholder="Søk tabell"
          className="min-h-11 pl-9"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {message ? (
        <p role="status" className="mt-3">
          {message}
        </p>
      ) : null}
      <ul className="mt-2 divide-y">
        {visible.map((t) => (
          <li key={t.table_name}>
            <button
              type="button"
              className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-left"
              onClick={() => {
                setSelected(t.table_name)
                setPage(0)
              }}
            >
              <span className="font-medium">{t.table_name}</span>
              <span className="text-sm tabular-nums text-muted-foreground">
                {t.kind === 'view' ? 'visning · ' : ''}
                {t.row_count.toLocaleString('nb-NO')} rader
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
