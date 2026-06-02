import { useMemo } from 'react'
import type {
  CommunionRecord,
  ConfessionRecord,
  FastingDay,
  JournalEntry,
  PrayerRuleState,
  Settings,
} from '@/types'
import { STORE_KEYS, useLocalStorage } from './storage'
import { DEFAULT_RULE_IDS, PRAYERS } from './prayers'
import { addDays, daysBetween, fromISO, toISO, todayISO } from './date'
import { eventsInRange, isWeeklyFastDay } from './calendarData'

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  lastConfession: '',
  fastWindowDays: 14,
}

export function useSettings() {
  return useLocalStorage<Settings>(STORE_KEYS.settings, DEFAULT_SETTINGS)
}

export function useJournal() {
  return useLocalStorage<JournalEntry[]>(STORE_KEYS.journal, [])
}

export function useFasting() {
  return useLocalStorage<FastingDay>(STORE_KEYS.fasting, {})
}

export function useConfessions() {
  return useLocalStorage<ConfessionRecord[]>(STORE_KEYS.confession, [])
}

export function useCommunions() {
  return useLocalStorage<CommunionRecord[]>(STORE_KEYS.communion, [])
}

export function usePrayerRule(): [PrayerRuleState, (v: PrayerRuleState | ((p: PrayerRuleState) => PrayerRuleState)) => void] {
  const initial: PrayerRuleState = Object.fromEntries(
    PRAYERS.map((p) => [p.id, DEFAULT_RULE_IDS.includes(p.id)]),
  )
  return useLocalStorage<PrayerRuleState>(STORE_KEYS.rule, initial)
}

export interface ReadinessFactor {
  id: string
  label: string
  detail: string
  met: boolean
  /** weight toward overall readiness (0-1) */
  weight: number
}

export interface Readiness {
  score: number // 0-100
  factors: ReadinessFactor[]
  todayPrayerCompletion: number // 0-1
  fastStreak: number
}

/** Is today a fasting day per the calendar (a fasting period or Wed/Fri)? */
export function isFastingDay(date: Date): boolean {
  if (isWeeklyFastDay(date)) return true
  const events = eventsInRange(date, date)
  return events.some((e) => e.kind === 'fast')
}

export function useReadiness(
  settings: Settings,
  fasting: FastingDay,
  confessions: ConfessionRecord[],
  rule: PrayerRuleState,
  journal: JournalEntry[],
): Readiness {
  return useMemo(() => {
    const today = new Date()
    const todayIso = todayISO()

    // 1. Confession recency
    const lastConfessionIso =
      confessions.length > 0
        ? confessions.map((c) => c.date).sort().at(-1)!
        : settings.lastConfession
    const confessionDays = lastConfessionIso
      ? daysBetween(fromISO(lastConfessionIso), today)
      : Infinity
    const confessionMet = confessionDays <= 40

    // 2. Fasting adherence over the fast window
    const window = Math.max(1, settings.fastWindowDays)
    let kept = 0
    let required = 0
    for (let i = 0; i < window; i++) {
      const d = addDays(today, -i)
      const iso = toISO(d)
      if (isFastingDay(d)) {
        required++
        if (fasting[iso]) kept++
      }
    }
    const fastingAdherence = required === 0 ? 1 : kept / required
    const fastingMet = fastingAdherence >= 0.8

    // current consecutive fast streak (counting required fast days kept)
    let fastStreak = 0
    for (let i = 0; i < 60; i++) {
      const d = addDays(today, -i)
      if (!isFastingDay(d)) continue
      if (fasting[toISO(d)]) fastStreak++
      else break
    }

    // 3. Prayer rule completion today
    const ruleIds = Object.entries(rule)
      .filter(([, on]) => on)
      .map(([id]) => id)
    const todayEntry = journal.find((j) => j.date === todayIso)
    const prayedToday = todayEntry ? todayEntry.prayers.filter((p) => ruleIds.includes(p)).length : 0
    const todayPrayerCompletion = ruleIds.length === 0 ? 0 : prayedToday / ruleIds.length
    const prayerMet = todayPrayerCompletion >= 0.6

    // 4. Reconciliation / reflection — has the user journaled recently
    const recentReflection = journal.some(
      (j) => daysBetween(fromISO(j.date), today) <= 3 && j.reflection.trim().length > 0,
    )

    const factors: ReadinessFactor[] = [
      {
        id: 'confession',
        label: 'Confession',
        detail: confessionMet
          ? `Confessed ${confessionDays === 0 ? 'today' : `${confessionDays} day(s) ago`}`
          : lastConfessionIso
            ? `Last confession ${confessionDays} days ago`
            : 'No confession recorded yet',
        met: confessionMet,
        weight: 0.35,
      },
      {
        id: 'fasting',
        label: 'Fasting',
        detail:
          required === 0
            ? 'No fasting days required in this window'
            : `${kept}/${required} fasting days kept (${Math.round(fastingAdherence * 100)}%)`,
        met: fastingMet,
        weight: 0.3,
      },
      {
        id: 'prayer',
        label: 'Prayer rule',
        detail:
          ruleIds.length === 0
            ? 'No prayer rule set'
            : `${prayedToday}/${ruleIds.length} prayers completed today`,
        met: prayerMet,
        weight: 0.25,
      },
      {
        id: 'reflection',
        label: 'Reflection',
        detail: recentReflection ? 'Reflected within the last 3 days' : 'No recent reflection',
        met: recentReflection,
        weight: 0.1,
      },
    ]

    const score = Math.round(
      factors.reduce((sum, f) => sum + (f.met ? f.weight : 0), 0) * 100,
    )

    return { score, factors, todayPrayerCompletion, fastStreak }
  }, [settings, fasting, confessions, rule, journal])
}
