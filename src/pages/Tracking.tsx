import { useMemo, useState } from 'react'
import { PageHeader, Card, Pill, Button, EmptyState } from '@/components/ui'
import { ChevronLeftIcon, ChevronRightIcon, CrossIcon, FlameIcon, PlusIcon } from '@/components/icons'
import {
  isFastingDay,
  useCommunions,
  useConfessions,
  useFasting,
  useSettings,
} from '@/lib/useData'
import { daysBetween, formatLong, fromISO, isSameDay, toISO, todayISO, WEEKDAYS } from '@/lib/date'
import type { CommunionRecord, ConfessionRecord } from '@/types'

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

function MonthFastGrid() {
  const [fasting, setFasting] = useFasting()
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const today = new Date()
  const firstWeekday = cursor.getDay()
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)),
  ]

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const stats = useMemo(() => {
    const total = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    let required = 0
    let kept = 0
    for (let i = 0; i < total; i++) {
      const d = new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)
      if (isFastingDay(d)) {
        required++
        if (fasting[toISO(d)]) kept++
      }
    }
    return { required, kept }
  }, [cursor, fasting])

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-serif text-lg font-bold text-qred-700">Fasting log</h3>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-200"
            aria-label="Previous month"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <span className="w-36 text-center text-sm font-semibold text-ink">{monthLabel}</span>
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-200"
            aria-label="Next month"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />
          const iso = toISO(d)
          const fast = isFastingDay(d)
          const kept = !!fasting[iso]
          const isToday = isSameDay(d, today)
          const future = d.getTime() > today.getTime() && !isToday
          return (
            <button
              key={iso}
              disabled={!fast || future}
              onClick={() => setFasting((prev) => ({ ...prev, [iso]: !prev[iso] }))}
              className={`relative aspect-square rounded-lg text-sm transition ${
                isToday ? 'ring-2 ring-gold-400' : ''
              } ${
                !fast
                  ? 'text-ink-soft/50'
                  : kept
                    ? 'bg-emerald-600 font-semibold text-white shadow'
                    : future
                      ? 'bg-qred-50/50 text-qred-300'
                      : 'bg-qred-50 font-semibold text-qred-700 hover:bg-qred-100'
              }`}
            >
              {d.getDate()}
              {fast && !kept && !future && (
                <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-qred-400" />
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-emerald-600" /> Kept
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-qred-50 ring-1 ring-qred-200" /> Fasting day
        </span>
        <span className="ml-auto font-semibold text-ink">
          {stats.kept}/{stats.required} kept this month
        </span>
      </div>
    </Card>
  )
}

function ConfessionSection() {
  const [confessions, setConfessions] = useConfessions()
  const [settings, setSettings] = useSettings()
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(todayISO())
  const [priest, setPriest] = useState('')
  const [notes, setNotes] = useState('')

  const sorted = [...confessions].sort((a, b) => b.date.localeCompare(a.date))
  const last = sorted[0]?.date ?? settings.lastConfession
  const days = last ? daysBetween(fromISO(last), new Date()) : null

  function add() {
    const rec: ConfessionRecord = { id: uid(), date, priest: priest.trim(), notes: notes.trim() }
    setConfessions((prev) => [...prev, rec])
    setSettings((prev) => ({ ...prev, lastConfession: date }))
    setPriest('')
    setNotes('')
    setDate(todayISO())
    setOpen(false)
  }

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CrossIcon className="h-5 w-5 text-gold-600" />
          <h3 className="font-serif text-lg font-bold text-qred-700">Confession</h3>
        </div>
        <Button variant="ghost" onClick={() => setOpen((v) => !v)}>
          <PlusIcon className="h-4 w-4" /> Record
        </Button>
      </div>

      <div className="mb-3 rounded-xl bg-cream-100 px-4 py-3 text-sm">
        {last ? (
          <p className="text-ink">
            Last confession <span className="font-semibold">{formatLong(fromISO(last))}</span>
            {days !== null && (
              <Pill tone={days <= 40 ? 'green' : 'red'}>
                {days === 0 ? 'today' : `${days} day(s) ago`}
              </Pill>
            )}
          </p>
        ) : (
          <p className="text-ink-soft">No confession recorded yet.</p>
        )}
      </div>

      {open && (
        <div className="mb-4 space-y-3 rounded-xl border border-cream-300 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink-soft">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-cream-300 px-3 py-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink-soft">Father confessor</span>
              <input
                type="text"
                value={priest}
                onChange={(e) => setPriest(e.target.value)}
                placeholder="Abba ..."
                className="w-full rounded-lg border border-cream-300 px-3 py-2"
              />
            </label>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink-soft">Notes (private)</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Penance, guidance received…"
              className="w-full rounded-lg border border-cream-300 px-3 py-2"
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={add}>Save</Button>
          </div>
        </div>
      )}

      {sorted.length > 0 && (
        <ul className="space-y-2">
          {sorted.slice(0, 5).map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-3 rounded-lg border border-cream-200 px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{formatLong(fromISO(c.date))}</p>
                {c.priest && <p className="text-xs text-ink-soft">{c.priest}</p>}
                {c.notes && <p className="mt-0.5 truncate text-xs text-ink-soft">{c.notes}</p>}
              </div>
              <button
                onClick={() => setConfessions((prev) => prev.filter((x) => x.id !== c.id))}
                className="shrink-0 text-xs text-ink-soft hover:text-qred-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function CommunionSection() {
  const [communions, setCommunions] = useCommunions()
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(todayISO())
  const [church, setChurch] = useState('')
  const [notes, setNotes] = useState('')

  const sorted = [...communions].sort((a, b) => b.date.localeCompare(a.date))

  function add() {
    const rec: CommunionRecord = { id: uid(), date, church: church.trim(), notes: notes.trim() }
    setCommunions((prev) => [...prev, rec])
    setChurch('')
    setNotes('')
    setDate(todayISO())
    setOpen(false)
  }

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FlameIcon className="h-5 w-5 text-gold-600" />
          <h3 className="font-serif text-lg font-bold text-qred-700">Holy Communion received</h3>
        </div>
        <Button variant="ghost" onClick={() => setOpen((v) => !v)}>
          <PlusIcon className="h-4 w-4" /> Record
        </Button>
      </div>

      {open && (
        <div className="mb-4 space-y-3 rounded-xl border border-cream-300 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink-soft">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-cream-300 px-3 py-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink-soft">Church</span>
              <input
                type="text"
                value={church}
                onChange={(e) => setChurch(e.target.value)}
                placeholder="e.g. Medhane Alem"
                className="w-full rounded-lg border border-cream-300 px-3 py-2"
              />
            </label>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink-soft">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-cream-300 px-3 py-2"
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={add}>Save</Button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState title="No communions recorded" hint="Record each time you partake of the Holy Mysteries." />
      ) : (
        <ul className="space-y-2">
          {sorted.slice(0, 5).map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-3 rounded-lg border border-cream-200 px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{formatLong(fromISO(c.date))}</p>
                {c.church && <p className="text-xs text-ink-soft">{c.church}</p>}
                {c.notes && <p className="mt-0.5 truncate text-xs text-ink-soft">{c.notes}</p>}
              </div>
              <button
                onClick={() => setCommunions((prev) => prev.filter((x) => x.id !== c.id))}
                className="shrink-0 text-xs text-ink-soft hover:text-qred-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function Tracking() {
  return (
    <div className="animate-fade-in-up space-y-5">
      <PageHeader
        title="Tracking"
        subtitle="Fasting, confession and Holy Communion — the pillars of your preparation."
      />
      <MonthFastGrid />
      <ConfessionSection />
      <CommunionSection />
    </div>
  )
}
