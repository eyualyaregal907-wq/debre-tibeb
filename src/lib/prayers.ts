import type { PrayerDefinition } from '@/types'

/**
 * Common elements of a daily prayer rule in the Ethiopian Orthodox Tewahedo
 * tradition. Users enable the ones that form their personal rule (ስርዓተ ጸሎት).
 */
export const PRAYERS: PrayerDefinition[] = [
  {
    id: 'wudase-mariam',
    title: 'Wudase Mariam',
    amharic: 'ውዳሴ ማርያም',
    description: 'The Praises of St. Mary, prayed daily with a portion for each day of the week.',
    time: 'morning',
  },
  {
    id: 'kidan-zenageh',
    title: 'Kidan — Morning Covenant',
    amharic: 'ኪዳን ዘነግህ',
    description: 'The morning Covenant prayer of thanksgiving.',
    time: 'morning',
  },
  {
    id: 'abun',
    title: 'Abun (Lord’s Prayer)',
    amharic: 'አቡነ ዘበሰማያት',
    description: 'The Lord’s Prayer, “Our Father who art in heaven.”',
    time: 'anytime',
  },
  {
    id: 'psalms',
    title: 'Mezmure Dawit — Psalms of David',
    amharic: 'መዝሙረ ዳዊት',
    description: 'Reading of the Psalter, the prayer book of the Church.',
    time: 'anytime',
  },
  {
    id: 'creed',
    title: 'Nicene Creed',
    amharic: 'ጸሎተ ሃይማኖት',
    description: 'Confession of the Orthodox faith.',
    time: 'anytime',
  },
  {
    id: 'kidase-prep',
    title: 'Preparation for the Liturgy',
    amharic: 'ቅዳሴ',
    description: 'Prayers of preparation before partaking of the Divine Liturgy (Kidase).',
    time: 'morning',
  },
  {
    id: 'jesus-prayer',
    title: 'Jesus Prayer',
    amharic: 'ጸሎተ ኢየሱስ',
    description: '“Lord Jesus Christ, Son of God, have mercy on me, a sinner.”',
    time: 'anytime',
  },
  {
    id: 'kidan-zewetr',
    title: 'Kidan — Evening Covenant',
    amharic: 'ኪዳን ዘሰርክ',
    description: 'The evening Covenant prayer.',
    time: 'evening',
  },
  {
    id: 'compline',
    title: 'Nighe / Evening Psalms',
    amharic: 'ጸሎተ ሌሊት',
    description: 'Night prayers and examination of conscience before sleep.',
    time: 'night',
  },
]

export const DEFAULT_RULE_IDS = ['wudase-mariam', 'abun', 'creed', 'jesus-prayer']

export const PRAYER_BY_ID: Record<string, PrayerDefinition> = Object.fromEntries(
  PRAYERS.map((p) => [p.id, p]),
)

export const TIME_LABEL: Record<PrayerDefinition['time'], string> = {
  morning: 'Morning',
  midday: 'Midday',
  evening: 'Evening',
  night: 'Night',
  anytime: 'Anytime',
}
