export type ISODate = string // 'YYYY-MM-DD'

export type EventKind = 'feast' | 'fast'

export interface LiturgicalEvent {
  id: string
  title: string
  amharic?: string
  kind: EventKind
  /** inclusive start date */
  start: ISODate
  /** inclusive end date (same as start for single-day events) */
  end: ISODate
  description: string
  movable: boolean
}

export interface PrayerDefinition {
  id: string
  title: string
  amharic?: string
  description: string
  /** suggested time of day */
  time: 'morning' | 'midday' | 'evening' | 'night' | 'anytime'
}

export interface JournalEntry {
  id: string
  date: ISODate
  /** ids of prayers completed */
  prayers: string[]
  gratitude: string
  reflection: string
  /** 1-5 self-assessed spiritual focus */
  mood: number
  createdAt: string
}

export interface FastingDay {
  /** keyed by ISODate -> true means the fast was kept */
  [date: ISODate]: boolean
}

export interface ConfessionRecord {
  id: string
  date: ISODate
  priest: string
  notes: string
}

export interface PrayerRuleState {
  /** prayer definition id -> enabled in the user's personal rule */
  [prayerId: string]: boolean
}

export interface CommunionRecord {
  id: string
  date: ISODate
  church: string
  notes: string
}

export interface Settings {
  name: string
  lastConfession: ISODate | ''
  /** number of days the user aims to fast before communion */
  fastWindowDays: number
}
