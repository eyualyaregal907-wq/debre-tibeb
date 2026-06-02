import { useMemo, useState } from 'react'
import { PageHeader, Card, Pill, Button, EmptyState } from '@/components/ui'
import { BookIcon, CheckCircleIcon } from '@/components/icons'
import { useJournal, usePrayerRule } from '@/lib/useData'
import { PRAYERS, PRAYER_BY_ID, TIME_LABEL } from '@/lib/prayers'
import { formatLong, fromISO, todayISO } from '@/lib/date'
import type { JournalEntry } from '@/types'

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

const MOODS = ['Distracted', 'Weary', 'Steady', 'Prayerful', 'Renewed']

export function Journal() {
  const [journal, setJournal] = useJournal()
  const [rule] = usePrayerRule()
  const [date, setDate] = useState(todayISO())

  const ruleIds = useMemo(
    () =>
      Object.entries(rule)
        .filter(([, on]) => on)
        .map(([id]) => id),
    [rule],
  )

  // prayers shown for the day: rule prayers first, then the rest
  const orderedPrayers = useMemo(() => {
    const inRule = PRAYERS.filter((p) => ruleIds.includes(p.id))
    const rest = PRAYERS.filter((p) => !ruleIds.includes(p.id))
    return [...inRule, ...rest]
  }, [ruleIds])

  const entry = journal.find((j) => j.date === date)
  const prayers = new Set(entry?.prayers ?? [])
  const [gratitude, setGratitude] = useState(entry?.gratitude ?? '')
  const [reflection, setReflection] = useState(entry?.reflection ?? '')
  const [mood, setMood] = useState(entry?.mood ?? 3)
  const [savedFlash, setSavedFlash] = useState(false)

  // when date changes, reload the form from storage
  function changeDate(next: string) {
    setDate(next)
    const e = journal.find((j) => j.date === next)
    setGratitude(e?.gratitude ?? '')
    setReflection(e?.reflection ?? '')
    setMood(e?.mood ?? 3)
  }

  function upsert(mutate: (e: JournalEntry) => JournalEntry) {
    setJournal((prev) => {
      const existing = prev.find((j) => j.date === date)
      const base: JournalEntry =
        existing ?? {
          id: uid(),
          date,
          prayers: [],
          gratitude: '',
          reflection: '',
          mood: 3,
          createdAt: new Date().toISOString(),
        }
      const updated = mutate(base)
      const others = prev.filter((j) => j.date !== date)
      return [...others, updated]
    })
  }

  function togglePrayer(id: string) {
    upsert((e) => {
      const has = e.prayers.includes(id)
      return { ...e, prayers: has ? e.prayers.filter((p) => p !== id) : [...e.prayers, id] }
    })
  }

  function save() {
    upsert((e) => ({ ...e, gratitude, reflection, mood }))
    setSavedFlash(true)
    setTimeout(() => setSavedFlash(false), 1800)
  }

  const past = [...journal].sort((a, b) => b.date.localeCompare(a.date)).filter((j) => j.date !== date)

  const completed = orderedPrayers.filter((p) => prayers.has(p.id)).length

  return (
    <div className="animate-fade-in-up space-y-5">
      <PageHeader
        title="Prayer Journal"
        subtitle="Log your daily prayers and reflections — ጸሎተ ዕለት."
      />

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink-soft">Date</span>
            <input
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => changeDate(e.target.value)}
              className="rounded-lg border border-cream-300 px-3 py-2"
            />
          </label>
          <div className="text-right">
            <p className="font-serif text-sm font-semibold text-qred-700">{formatLong(fromISO(date))}</p>
            <p className="text-xs text-ink-soft">
              {completed} prayer{completed === 1 ? '' : 's'} completed
            </p>
          </div>
        </div>

        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">Prayers</h3>
        <ul className="space-y-2">
          {orderedPrayers.map((p) => {
            const done = prayers.has(p.id)
            const inRule = ruleIds.includes(p.id)
            return (
              <li key={p.id}>
                <button
                  onClick={() => togglePrayer(p.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    done ? 'border-emerald-200 bg-emerald-50' : 'border-cream-200 hover:bg-cream-100'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-cream-300 text-transparent'
                    }`}
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{p.title}</p>
                      {inRule && <Pill tone="gold">rule</Pill>}
                    </div>
                    {p.amharic && <p className="truncate font-serif text-xs text-gold-700">{p.amharic}</p>}
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-ink-soft">{TIME_LABEL[p.time]}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card>
        <h3 className="mb-3 font-serif text-lg font-bold text-qred-700">Reflection</h3>
        <label className="mb-3 block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">Gratitude — Egziabher Yimesgen</span>
          <textarea
            value={gratitude}
            onChange={(e) => setGratitude(e.target.value)}
            rows={2}
            placeholder="What are you thankful to God for today?"
            className="w-full rounded-lg border border-cream-300 px-3 py-2"
          />
        </label>
        <label className="mb-3 block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">Reflection &amp; repentance</span>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            rows={4}
            placeholder="Examine your conscience, note struggles and graces…"
            className="w-full rounded-lg border border-cream-300 px-3 py-2"
          />
        </label>
        <div className="mb-4">
          <span className="mb-2 block text-sm font-medium text-ink-soft">Spiritual focus</span>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((label, i) => (
              <button
                key={label}
                onClick={() => setMood(i + 1)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  mood === i + 1 ? 'bg-qred-700 text-cream-100' : 'bg-cream-200 text-ink-soft hover:bg-cream-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          {savedFlash && <span className="text-sm font-medium text-emerald-600">Saved ✓</span>}
          <Button onClick={save}>Save entry</Button>
        </div>
      </Card>

      <div>
        <h3 className="mb-3 font-serif text-lg font-bold text-qred-700">Past entries</h3>
        {past.length === 0 ? (
          <EmptyState
            icon={<BookIcon className="h-8 w-8" />}
            title="Your journal is empty"
            hint="Log today’s prayers and reflection to begin your record."
          />
        ) : (
          <ul className="space-y-3">
            {past.slice(0, 20).map((j) => (
              <Card key={j.id} className="!p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink">{formatLong(fromISO(j.date))}</p>
                  <div className="flex items-center gap-2">
                    <Pill tone="gold">{j.prayers.length} prayers</Pill>
                    <Pill tone="neutral">{MOODS[j.mood - 1] ?? '—'}</Pill>
                  </div>
                </div>
                {j.gratitude && (
                  <p className="mt-2 text-sm text-ink">
                    <span className="font-semibold text-gold-700">Gratitude: </span>
                    {j.gratitude}
                  </p>
                )}
                {j.reflection && <p className="mt-1 text-sm text-ink-soft">{j.reflection}</p>}
                {j.prayers.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {j.prayers.map((id) => (
                      <span key={id} className="rounded-full bg-cream-200 px-2 py-0.5 text-[11px] text-ink-soft">
                        {PRAYER_BY_ID[id]?.title ?? id}
                      </span>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => setJournal((prev) => prev.filter((x) => x.id !== j.id))}
                  className="mt-2 text-xs text-ink-soft hover:text-qred-600"
                >
                  Delete entry
                </button>
              </Card>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
