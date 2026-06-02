import { useMemo, useState } from 'react'
import { PageHeader, Card, Pill } from '@/components/ui'
import { ChevronLeftIcon, ChevronRightIcon, FlameIcon, SparkleIcon } from '@/components/icons'
import { eventsForYear, isWeeklyFastDay } from '@/lib/calendarData'
import { formatLong, fromISO, isSameDay, isWithin, toISO, WEEKDAYS } from '@/lib/date'
import { formatEthiopian, gregorianToEthiopian } from '@/lib/ethiopianCalendar'
import type { LiturgicalEvent } from '@/types'

export function CalendarPage() {
  const today = new Date()
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState<Date>(today)

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const yearEvents = useMemo(() => eventsForYear(year), [year])

  const firstWeekday = cursor.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ]

  function eventsOn(date: Date): LiturgicalEvent[] {
    const iso = toISO(date)
    return yearEvents.filter((e) => iso >= e.start && iso <= e.end)
  }

  const monthEvents = yearEvents.filter((e) => {
    const s = fromISO(e.start)
    const en = fromISO(e.end)
    return (
      (s.getFullYear() === year && s.getMonth() === month) ||
      (en.getFullYear() === year && en.getMonth() === month) ||
      isWithin(new Date(year, month, 15), s, en)
    )
  })

  const selectedEvents = eventsOn(selected)
  const selectedFasting =
    isWeeklyFastDay(selected) || selectedEvents.some((e) => e.kind === 'fast')
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="animate-fade-in-up space-y-5">
      <PageHeader
        title="Calendar"
        subtitle="Feasts and fasts of the Ethiopian Orthodox Tewahedo Church."
      />

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-serif text-lg font-bold text-qred-700">{monthLabel}</p>
            <p className="text-xs text-gold-700">
              {formatEthiopian(gregorianToEthiopian(new Date(year, month, 15)), false)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-200"
              aria-label="Previous month"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => {
                setCursor(new Date(today.getFullYear(), today.getMonth(), 1))
                setSelected(today)
              }}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-qred-700 hover:bg-cream-200"
            >
              Today
            </button>
            <button
              onClick={() => setCursor(new Date(year, month + 1, 1))}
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
            const evs = eventsOn(d)
            const hasFeast = evs.some((e) => e.kind === 'feast')
            const hasFast = evs.some((e) => e.kind === 'fast') || isWeeklyFastDay(d)
            const isToday = isSameDay(d, today)
            const isSel = isSameDay(d, selected)
            return (
              <button
                key={toISO(d)}
                onClick={() => setSelected(d)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition ${
                  isSel
                    ? 'bg-qred-700 font-bold text-cream-100 shadow'
                    : isToday
                      ? 'bg-gold-100 font-semibold text-qred-700'
                      : 'hover:bg-cream-200'
                }`}
              >
                {d.getDate()}
                <span className="mt-0.5 flex h-1.5 gap-0.5">
                  {hasFeast && (
                    <span className={`h-1.5 w-1.5 rounded-full ${isSel ? 'bg-gold-300' : 'bg-gold-500'}`} />
                  )}
                  {hasFast && (
                    <span className={`h-1.5 w-1.5 rounded-full ${isSel ? 'bg-cream-200' : 'bg-qred-500'}`} />
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-gold-500" /> Feast
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-qred-500" /> Fast
          </span>
        </div>
      </Card>

      {/* Selected day detail */}
      <Card>
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-qred-700">{formatLong(selected)}</h3>
          {selectedFasting ? <Pill tone="red">Fasting day</Pill> : <Pill tone="green">No fast</Pill>}
        </div>
        <p className="mb-3 text-xs text-gold-700">{formatEthiopian(gregorianToEthiopian(selected))}</p>
        {selectedEvents.length === 0 ? (
          <p className="text-sm text-ink-soft">
            {isWeeklyFastDay(selected)
              ? 'Weekly fast (Wednesday/Friday). No major feast today.'
              : 'No major feast or fast recorded for this day.'}
          </p>
        ) : (
          <ul className="space-y-3">
            {selectedEvents.map((e) => (
              <EventRow key={e.id} event={e} />
            ))}
          </ul>
        )}
      </Card>

      {/* Month list */}
      <Card>
        <h3 className="mb-3 font-serif text-lg font-bold text-qred-700">This month</h3>
        {monthEvents.length === 0 ? (
          <p className="text-sm text-ink-soft">No major feasts or fasts this month.</p>
        ) : (
          <ul className="space-y-3">
            {monthEvents.map((e) => (
              <EventRow key={e.id} event={e} showDate />
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function EventRow({ event, showDate }: { event: LiturgicalEvent; showDate?: boolean }) {
  const start = fromISO(event.start)
  const end = fromISO(event.end)
  const multiDay = event.start !== event.end
  return (
    <li className="flex gap-3">
      <span
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          event.kind === 'fast' ? 'bg-qred-50 text-qred-700' : 'bg-gold-100 text-gold-700'
        }`}
      >
        {event.kind === 'fast' ? <FlameIcon className="h-5 w-5" /> : <SparkleIcon className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-ink">{event.title}</p>
          {event.movable && <Pill tone="neutral">movable</Pill>}
        </div>
        {event.amharic && <p className="font-serif text-sm text-gold-700">{event.amharic}</p>}
        {showDate && (
          <p className="mt-0.5 text-xs font-medium text-ink-soft">
            {multiDay
              ? `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
              : start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        )}
        <p className="mt-0.5 text-xs text-ink-soft">{event.description}</p>
      </div>
    </li>
  )
}
