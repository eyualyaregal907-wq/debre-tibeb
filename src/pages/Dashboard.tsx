import { Link } from 'react-router-dom'
import { ProgressRing } from '@/components/ProgressRing'
import { Card, Pill } from '@/components/ui'
import { CheckCircleIcon, CrossIcon, FlameIcon, SparkleIcon } from '@/components/icons'
import {
  isFastingDay,
  useConfessions,
  useFasting,
  useJournal,
  usePrayerRule,
  useReadiness,
  useSettings,
} from '@/lib/useData'
import { PRAYER_BY_ID } from '@/lib/prayers'
import { eventsInRange } from '@/lib/calendarData'
import { addDays, daysBetween, formatLong, fromISO, toISO } from '@/lib/date'
import { formatEthiopian, gregorianToEthiopian } from '@/lib/ethiopianCalendar'

export function Dashboard() {
  const [settings] = useSettings()
  const [fasting, setFasting] = useFasting()
  const [confessions] = useConfessions()
  const [rule] = usePrayerRule()
  const [journal] = useJournal()

  const readiness = useReadiness(settings, fasting, confessions, rule, journal)

  const today = new Date()
  const todayIso = toISO(today)
  const eth = gregorianToEthiopian(today)
  const fastingToday = isFastingDay(today)
  const keptToday = !!fasting[todayIso]

  const ruleIds = Object.entries(rule)
    .filter(([, on]) => on)
    .map(([id]) => id)
  const todayEntry = journal.find((j) => j.date === todayIso)
  const prayedIds = new Set(todayEntry?.prayers ?? [])

  const upcoming = eventsInRange(today, addDays(today, 45)).slice(0, 4)

  const greeting = settings.name ? `Selam, ${settings.name}` : 'Selam'

  return (
    <div className="animate-fade-in-up space-y-5">
      <div>
        <p className="text-sm text-ink-soft">{formatLong(today)}</p>
        <h1 className="font-serif text-2xl font-bold text-qred-700 md:text-3xl">{greeting}</h1>
        <p className="mt-0.5 text-sm text-gold-700">{formatEthiopian(eth)}</p>
      </div>

      {/* Readiness hero */}
      <Card className="bg-gradient-to-br from-white to-cream-100">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <ProgressRing value={readiness.score} sublabel="Communion readiness" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <CrossIcon className="h-5 w-5 text-gold-600" />
              <h2 className="font-serif text-lg font-bold text-qred-700">Preparation for Qurban</h2>
            </div>
            <p className="text-sm text-ink-soft">
              Your readiness reflects confession, fasting, prayer and reflection. Approach the
              Holy Mysteries with reverence and a contrite heart.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {readiness.factors.map((f) => (
                <Pill key={f.id} tone={f.met ? 'green' : 'neutral'}>
                  {f.met ? '✓' : '•'} {f.label}
                </Pill>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Quick actions row */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-qred-50 text-qred-700">
              <FlameIcon className="h-5 w-5" />
            </span>
            <span className="font-serif text-2xl font-bold text-qred-700">{readiness.fastStreak}</span>
          </div>
          <div className="mt-3">
            <p className="text-sm font-semibold text-ink">Fast streak</p>
            <p className="text-xs text-ink-soft">consecutive fasting days kept</p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-100 text-gold-700">
              <CheckCircleIcon className="h-5 w-5" />
            </span>
            <span className="font-serif text-2xl font-bold text-qred-700">
              {Math.round(readiness.todayPrayerCompletion * 100)}%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-sm font-semibold text-ink">Prayer rule today</p>
            <p className="text-xs text-ink-soft">
              {prayedIds.size}/{ruleIds.length} prayers completed
            </p>
          </div>
        </Card>
      </div>

      {/* Today's fast */}
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-lg font-bold text-qred-700">Today’s observance</h3>
              {fastingToday ? <Pill tone="red">Fasting day</Pill> : <Pill tone="green">Feast / ordinary</Pill>}
            </div>
            <p className="mt-1 text-sm text-ink-soft">
              {fastingToday
                ? 'A fasting day per the Church calendar. May your fast be acceptable.'
                : 'No fast prescribed today. Give thanks and keep your prayer rule.'}
            </p>
          </div>
          {fastingToday && (
            <button
              onClick={() => setFasting((prev) => ({ ...prev, [todayIso]: !prev[todayIso] }))}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                keptToday
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-cream-200 text-ink-soft hover:bg-cream-300'
              }`}
            >
              {keptToday ? 'Fast kept ✓' : 'Mark kept'}
            </button>
          )}
        </div>
      </Card>

      {/* Prayer rule today */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-qred-700">Daily prayer rule</h3>
          <Link to="/journal" className="text-sm font-semibold text-gold-700 hover:underline">
            Open journal →
          </Link>
        </div>
        {ruleIds.length === 0 ? (
          <p className="text-sm text-ink-soft">
            No prayers in your rule yet. Set one up in{' '}
            <Link to="/settings" className="font-semibold text-qred-700 underline">
              Settings
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-2">
            {ruleIds.map((id) => {
              const prayer = PRAYER_BY_ID[id]
              if (!prayer) return null
              const done = prayedIds.has(id)
              return (
                <li
                  key={id}
                  className="flex items-center gap-3 rounded-xl border border-cream-200 px-3 py-2.5"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                      done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-cream-300 text-transparent'
                    }`}
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{prayer.title}</p>
                    {prayer.amharic && (
                      <p className="truncate font-serif text-xs text-gold-700">{prayer.amharic}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      {/* Upcoming */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-qred-700">Upcoming in the Church</h3>
          <Link to="/calendar" className="text-sm font-semibold text-gold-700 hover:underline">
            Full calendar →
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-ink-soft">No major feasts or fasts in the next 45 days.</p>
        ) : (
          <ul className="space-y-2">
            {upcoming.map((e) => {
              const start = fromISO(e.start)
              const days = daysBetween(today, start)
              return (
                <li key={e.id} className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      e.kind === 'fast' ? 'bg-qred-50 text-qred-700' : 'bg-gold-100 text-gold-700'
                    }`}
                  >
                    {e.kind === 'fast' ? <FlameIcon className="h-5 w-5" /> : <SparkleIcon className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{e.title}</p>
                    {e.amharic && <p className="truncate font-serif text-xs text-gold-700">{e.amharic}</p>}
                  </div>
                  <span className="shrink-0 text-xs font-medium text-ink-soft">
                    {days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `in ${days} days`}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
