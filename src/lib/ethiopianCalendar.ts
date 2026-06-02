// Conversion between the Gregorian and Ethiopian (Ge'ez) calendars.
// Uses the Amete Mihret epoch and the standard JDN-based algorithm.

const JDN_EPOCH_OFFSET_AMETE_MIHRET = 1723856

export interface EthiopianDate {
  year: number
  month: number // 1-13
  day: number // 1-30 (Pagume: 1-5/6)
}

export const ETHIOPIAN_MONTHS: { name: string; amharic: string }[] = [
  { name: 'Meskerem', amharic: 'መስከረም' },
  { name: 'Tikimt', amharic: 'ጥቅምት' },
  { name: 'Hidar', amharic: 'ኅዳር' },
  { name: 'Tahsas', amharic: 'ታኅሣሥ' },
  { name: 'Tir', amharic: 'ጥር' },
  { name: 'Yekatit', amharic: 'የካቲት' },
  { name: 'Megabit', amharic: 'መጋቢት' },
  { name: 'Miyazia', amharic: 'ሚያዝያ' },
  { name: 'Ginbot', amharic: 'ግንቦት' },
  { name: 'Sene', amharic: 'ሰኔ' },
  { name: 'Hamle', amharic: 'ሐምሌ' },
  { name: 'Nehase', amharic: 'ነሐሴ' },
  { name: 'Pagume', amharic: 'ጳጉሜን' },
]

function gregorianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  )
}

function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  const a = jdn + 32044
  const b = Math.floor((4 * a + 3) / 146097)
  const c = a - Math.floor((146097 * b) / 4)
  const d = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * d) / 4)
  const m = Math.floor((5 * e + 2) / 153)
  const day = e - Math.floor((153 * m + 2) / 5) + 1
  const month = m + 3 - 12 * Math.floor(m / 10)
  const year = 100 * b + d - 4800 + Math.floor(m / 10)
  return { year, month, day }
}

function ethiopianToJDN(year: number, month: number, day: number): number {
  return (
    JDN_EPOCH_OFFSET_AMETE_MIHRET +
    365 +
    365 * (year - 1) +
    Math.floor(year / 4) +
    30 * (month - 1) +
    day -
    1
  )
}

function jdnToEthiopian(jdn: number): EthiopianDate {
  const r = (jdn - JDN_EPOCH_OFFSET_AMETE_MIHRET) % 1461
  const n = (r % 365) + 365 * Math.floor(r / 1460)
  const year =
    4 * Math.floor((jdn - JDN_EPOCH_OFFSET_AMETE_MIHRET) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460)
  const month = Math.floor(n / 30) + 1
  const day = (n % 30) + 1
  return { year, month, day }
}

export function gregorianToEthiopian(date: Date): EthiopianDate {
  const jdn = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate())
  return jdnToEthiopian(jdn)
}

export function ethiopianToGregorian(year: number, month: number, day: number): Date {
  const jdn = ethiopianToJDN(year, month, day)
  const g = jdnToGregorian(jdn)
  return new Date(g.year, g.month - 1, g.day)
}

export function formatEthiopian(date: EthiopianDate, withAmharic = true): string {
  const m = ETHIOPIAN_MONTHS[date.month - 1]
  if (!m) return ''
  const base = `${m.name} ${date.day}, ${date.year}`
  return withAmharic ? `${base} (${m.amharic})` : base
}
