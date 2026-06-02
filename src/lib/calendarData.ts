import type { LiturgicalEvent } from '@/types'
import { ethiopianToGregorian, gregorianToEthiopian } from './ethiopianCalendar'
import { addDays, toISO } from './date'

/**
 * Orthodox (Julian computus) Easter / Fasika for a given Gregorian year.
 * Returns the Gregorian-calendar date of Resurrection Sunday, which the
 * Ethiopian Orthodox Tewahedo Church shares with the wider Eastern Church.
 */
export function orthodoxEaster(year: number): Date {
  const a = year % 4
  const b = year % 7
  const c = year % 19
  const d = (19 * c + 15) % 30
  const e = (2 * a + 4 * b - d + 34) % 7
  const month = Math.floor((d + e + 114) / 31) // 3 = March, 4 = April (Julian)
  const day = ((d + e + 114) % 31) + 1
  // Julian date -> add the Julian/Gregorian offset (13 days for 1900-2099)
  const julian = new Date(year, month - 1, day)
  return addDays(julian, 13)
}

function single(
  id: string,
  title: string,
  amharic: string,
  kind: LiturgicalEvent['kind'],
  date: Date,
  description: string,
  movable: boolean,
): LiturgicalEvent {
  const iso = toISO(date)
  return { id, title, amharic, kind, start: iso, end: iso, description, movable }
}

function range(
  id: string,
  title: string,
  amharic: string,
  kind: LiturgicalEvent['kind'],
  start: Date,
  end: Date,
  description: string,
  movable: boolean,
): LiturgicalEvent {
  return {
    id,
    title,
    amharic,
    kind,
    start: toISO(start),
    end: toISO(end),
    description,
    movable,
  }
}

/**
 * Build the major fixed feasts whose Ethiopian-calendar dates fall in the
 * given Gregorian year. Fixed feasts are anchored to the Ethiopian calendar,
 * so we resolve them from the two Ethiopian years that overlap this Gregorian
 * year.
 */
function fixedEvents(gregYear: number): LiturgicalEvent[] {
  const events: LiturgicalEvent[] = []
  // Ethiopian years overlapping this Gregorian year
  const ethYears = new Set<number>([
    gregorianToEthiopian(new Date(gregYear, 0, 1)).year,
    gregorianToEthiopian(new Date(gregYear, 11, 31)).year,
  ])

  const fixed: {
    id: string
    title: string
    amharic: string
    kind: LiturgicalEvent['kind']
    month: number
    day: number
    endMonth?: number
    endDay?: number
    description: string
  }[] = [
    {
      id: 'enkutatash',
      title: 'Enkutatash — New Year',
      amharic: 'እንቁጣጣሽ',
      kind: 'feast',
      month: 1,
      day: 1,
      description: 'Ethiopian New Year and the Feast of St. John the Baptist.',
    },
    {
      id: 'meskel',
      title: 'Meskel — Finding of the True Cross',
      amharic: 'መስቀል',
      kind: 'feast',
      month: 1,
      day: 17,
      description: 'Commemorates the finding of the True Cross by Empress Helena.',
    },
    {
      id: 'tsome-gena',
      title: 'Tsome Nebiyat — Advent Fast',
      amharic: 'ጾመ ነቢያት',
      kind: 'fast',
      month: 3,
      day: 15,
      endMonth: 4,
      endDay: 28,
      description:
        'The Fast of the Prophets (Advent), ~40 days of preparation for the Nativity.',
    },
    {
      id: 'gena',
      title: 'Genna — Nativity (Christmas)',
      amharic: 'ገና / ልደት',
      kind: 'feast',
      month: 4,
      day: 29,
      description: 'The Nativity of our Lord Jesus Christ.',
    },
    {
      id: 'timket',
      title: 'Timket — Theophany (Epiphany)',
      amharic: 'ጥምቀት',
      kind: 'feast',
      month: 5,
      day: 11,
      description: 'Celebrates the Baptism of Christ in the Jordan.',
    },
    {
      id: 'tsome-filseta',
      title: 'Tsome Filseta — Fast of the Assumption',
      amharic: 'ጾመ ፍልሰታ',
      kind: 'fast',
      month: 12,
      day: 1,
      endMonth: 12,
      endDay: 15,
      description: 'Two-week fast honouring the Dormition of the Theotokos (St. Mary).',
    },
    {
      id: 'filseta',
      title: 'Filseta — Assumption of St. Mary',
      amharic: 'ፍልሰታ',
      kind: 'feast',
      month: 12,
      day: 16,
      description: 'The Assumption (Dormition) of the Virgin Mary.',
    },
    {
      id: 'buhe',
      title: 'Buhe — Transfiguration (Debre Tabor)',
      amharic: 'ቡሄ / ደብረ ታቦር',
      kind: 'feast',
      month: 12,
      day: 13,
      description: 'The Transfiguration of Christ on Mount Tabor.',
    },
  ]

  for (const y of ethYears) {
    for (const f of fixed) {
      const start = ethiopianToGregorian(y, f.month, f.day)
      if (start.getFullYear() !== gregYear) continue
      if (f.endMonth && f.endDay) {
        const end = ethiopianToGregorian(y, f.endMonth, f.endDay)
        events.push(
          range(`${f.id}-${y}`, f.title, f.amharic, f.kind, start, end, f.description, false),
        )
      } else {
        events.push(single(`${f.id}-${y}`, f.title, f.amharic, f.kind, start, f.description, false))
      }
    }
  }

  return events
}

/** Movable feasts and fasts tied to Fasika (Orthodox Easter). */
function movableEvents(gregYear: number): LiturgicalEvent[] {
  const easter = orthodoxEaster(gregYear)
  const lentStart = addDays(easter, -55)
  const nineveh = addDays(lentStart, -14)
  const hosanna = addDays(easter, -7)
  const siklet = addDays(easter, -2)
  const ascension = addDays(easter, 39)
  const pentecost = addDays(easter, 49)
  const apostlesEnd = addDays(pentecost, 30)

  return [
    range(
      `nineveh-${gregYear}`,
      'Tsome Nenewe — Fast of Nineveh',
      'ጾመ ነነዌ',
      'fast',
      nineveh,
      addDays(nineveh, 2),
      'Three-day fast of repentance recalling the prophet Jonah and Nineveh.',
      true,
    ),
    range(
      `lent-${gregYear}`,
      'Abiy Tsom — Great Lent (Hudade)',
      'ዐቢይ ጾም',
      'fast',
      lentStart,
      addDays(easter, -1),
      'The Great Fast: 55 days of fasting and repentance before the Resurrection.',
      true,
    ),
    single(
      `hosanna-${gregYear}`,
      'Hosanna — Palm Sunday',
      'ሆሣዕና',
      'feast',
      hosanna,
      "Christ's triumphal entry into Jerusalem.",
      true,
    ),
    single(
      `siklet-${gregYear}`,
      'Siklet — Good Friday',
      'ስቅለት',
      'fast',
      siklet,
      'The Crucifixion of our Lord; a day of strict fasting and prayer.',
      true,
    ),
    single(
      `fasika-${gregYear}`,
      'Fasika — Resurrection (Tinsae)',
      'ፋሲካ / ትንሣኤ',
      'feast',
      easter,
      'The Resurrection of our Lord Jesus Christ — the feast of feasts.',
      true,
    ),
    single(
      `erget-${gregYear}`,
      'Erget — Ascension',
      'ዕርገት',
      'feast',
      ascension,
      'The Ascension of Christ into heaven, 40 days after the Resurrection.',
      true,
    ),
    single(
      `peraklitos-${gregYear}`,
      'Peraqlitos — Pentecost',
      'በዓለ ሃምሳ',
      'feast',
      pentecost,
      'The descent of the Holy Spirit upon the Apostles.',
      true,
    ),
    range(
      `hawaryat-${gregYear}`,
      'Tsome Hawaryat — Apostles’ Fast',
      'ጾመ ሐዋርያት',
      'fast',
      addDays(pentecost, 1),
      apostlesEnd,
      'The Fast of the Apostles, beginning after Pentecost.',
      true,
    ),
  ]
}

const cache = new Map<number, LiturgicalEvent[]>()

export function eventsForYear(gregYear: number): LiturgicalEvent[] {
  const cached = cache.get(gregYear)
  if (cached) return cached
  const all = [...fixedEvents(gregYear), ...movableEvents(gregYear)].sort((a, b) =>
    a.start.localeCompare(b.start),
  )
  cache.set(gregYear, all)
  return all
}

export function eventsInRange(start: Date, end: Date): LiturgicalEvent[] {
  const years = new Set<number>()
  for (let y = start.getFullYear(); y <= end.getFullYear(); y++) years.add(y)
  const startISO = toISO(start)
  const endISO = toISO(end)
  return [...years]
    .flatMap((y) => eventsForYear(y))
    .filter((e) => e.end >= startISO && e.start <= endISO)
    .sort((a, b) => a.start.localeCompare(b.start))
}

/** Weekly fasting rule: Wednesdays and Fridays (outside the 50 days of Easter). */
export function isWeeklyFastDay(date: Date): boolean {
  const day = date.getDay()
  return day === 3 || day === 5
}
