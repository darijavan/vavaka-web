import { copy } from './copy.ts'

/** The prayer a reminder opens; its title is kept so nothing has to load to show it. */
export type ReminderPrayer = { id: string; title: string }

export type Reminder = {
  hour: number
  minute: number
  enabled: boolean
  label: string
  prayer: ReminderPrayer | null
  /** Bit mask of the weekdays it rings on; see `dayBit`. */
  days: number
}

/** The bit of a weekday, from 1 for Monday to 7 for Sunday. */
export const dayBit = (weekday: number) => 1 << (weekday - 1)
export const everyDay = 0x7f
/** The app's cap (what iOS can schedule), kept so reminders behave the same everywhere. */
export const maxNotifications = 64

const week = [1, 2, 3, 4, 5, 6, 7]
export const weekdays = (days: number) => week.filter((weekday) => days & dayBit(weekday))

const pad = (n: number) => String(n).padStart(2, '0')
export const timeLabel = (r: Pick<Reminder, 'hour' | 'minute'>) => `${pad(r.hour)}:${pad(r.minute)}`

/** "Isan'andro" for every day, otherwise the weekday names. */
export const daysLabel = (days: number) =>
  days === everyDay ? copy.daily : weekdays(days).map((d) => copy.weekdays[d - 1]).join(', ')

export const defaultReminders: Reminder[] = [
  {
    hour: 6,
    minute: 0,
    enabled: false,
    label: copy.morningPrayer,
    prayer: { id: 'maraina-01', title: "Nifoha aho anio maraina, nohon'ny Fahasoavanao, ry…" },
    days: everyDay,
  },
  {
    hour: 20,
    minute: 0,
    enabled: false,
    label: copy.eveningPrayer,
    prayer: { id: 'hariva-01', title: "Ry Andriamanitro ô, Mpampianatro, Anton'ny faniriako! Ity…" },
    days: everyDay,
  },
]

const inRange = (value: unknown, maximum: number): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= maximum

/** Reads what `encodeReminder` or the Flutter app wrote, or its older `HH:MM:1:label`. */
export function decodeReminder(value: string): Reminder | null {
  if (!value.startsWith('{')) {
    const [hour, minute, enabled, ...label] = value.split(':')
    const h = Number(hour || NaN)
    const m = Number(minute || NaN)
    if (enabled === undefined || !inRange(h, 23) || !inRange(m, 59)) return null
    return { hour: h, minute: m, enabled: enabled === '1', label: label.join(':'), prayer: null, days: everyDay }
  }
  try {
    const json = JSON.parse(value)
    if (!inRange(json.hour, 23) || !inRange(json.minute, 59) || typeof json.enabled !== 'boolean') return null
    let days = everyDay
    if (json.days != null) {
      if (!Array.isArray(json.days) || !json.days.length) return null
      if (!json.days.every((d: unknown) => inRange(d, 7) && d > 0)) return null
      days = json.days.reduce((mask: number, d: number) => mask | dayBit(d), 0)
    }
    return {
      hour: json.hour,
      minute: json.minute,
      enabled: json.enabled,
      label: typeof json.label === 'string' ? json.label : '',
      prayer:
        typeof json.prayerId === 'string'
          ? { id: json.prayerId, title: typeof json.prayerTitle === 'string' ? json.prayerTitle : '' }
          : null,
      days,
    }
  } catch {
    return null
  }
}

export const encodeReminder = (r: Reminder) =>
  JSON.stringify({
    hour: r.hour,
    minute: r.minute,
    enabled: r.enabled,
    ...(r.label && { label: r.label }),
    ...(r.prayer && { prayerId: r.prayer.id, prayerTitle: r.prayer.title }),
    ...(r.days !== everyDay && { days: weekdays(r.days) }),
  })

const minutesOfDay = (r: Reminder) => r.hour * 60 + r.minute

/** By time; at the same time by first weekday, so Monday ones come first. */
export const sortReminders = (reminders: Reminder[]) =>
  reminders.toSorted(
    (a, b) =>
      minutesOfDay(a) - minutesOfDay(b) || weekdays(a.days)[0]! - weekdays(b.days)[0]! || a.days - b.days,
  )

/** Why a change was refused, or the reminders to save. */
export function saveReminder(
  reminders: Reminder[],
  next: Reminder,
  previous: Reminder | null,
): Reminder[] | 'timeInUse' | 'tooMany' {
  const others = reminders.filter((r) => r !== previous)
  // Reminders at the same time on different days don't clash.
  if (others.some((r) => minutesOfDay(r) === minutesOfDay(next) && r.days & next.days)) return 'timeInUse'
  const result = sortReminders([...others, { ...next, label: next.label.trim() }])
  const count = notificationCount(result)
  return count > maxNotifications && count > notificationCount(reminders) ? 'tooMany' : result
}

/** One per daily reminder, one per chosen weekday otherwise. */
export const notificationCount = (reminders: Reminder[]) =>
  reminders
    .filter((r) => r.enabled)
    .reduce((sum, r) => sum + (r.days === everyDay ? 1 : weekdays(r.days).length), 0)

const minute = 60_000
/** Old reminders must not all ring at once after the computer sleeps. */
const catchUp = 5 * minute

/** Whole minutes after `last` up to `now`, at most the last five. */
export function minutesToCheck(last: number, now: number): Date[] {
  const result: Date[] = []
  const floor = (time: number) => Math.floor(time / minute) * minute
  for (let at = Math.max(floor(last), floor(now) - catchUp) + minute; at <= now; at += minute)
    result.push(new Date(at))
  return result
}

export const ringsAt = (r: Reminder, at: Date) =>
  r.enabled &&
  r.hour === at.getHours() &&
  r.minute === at.getMinutes() &&
  // getDay() counts from Sunday.
  (r.days & dayBit(at.getDay() || 7)) !== 0
