import { expect, test } from 'vitest'
import {
  type Reminder,
  dayBit,
  daysLabel,
  decodeReminder,
  encodeReminder,
  everyDay,
  minutesToCheck,
  ringsAt,
  saveReminder,
} from '@/lib/reminders'

const reminder = (changes: Partial<Reminder> = {}): Reminder => ({
  hour: 6,
  minute: 0,
  enabled: true,
  label: '',
  prayer: null,
  days: everyDay,
  ...changes,
})

test('reads what the Flutter app saved', () => {
  expect(decodeReminder('06:05:1:Maraina: be')).toEqual(reminder({ minute: 5, label: 'Maraina: be' }))
  const full = reminder({ prayer: { id: 'a-01', title: 'A' }, days: dayBit(1) | dayBit(7), label: 'x' })
  expect(encodeReminder(full)).toBe(
    '{"hour":6,"minute":0,"enabled":true,"label":"x","prayerId":"a-01","prayerTitle":"A","days":[1,7]}',
  )
  expect(decodeReminder(encodeReminder(full))).toEqual(full)
  for (const broken of ['', '25:00:1', '6:00', '{', '{"hour":6}', '{"hour":6,"minute":0,"enabled":true,"days":[8]}'])
    expect(decodeReminder(broken)).toBeNull()
})

test('refuses clashing times, but not on other days', () => {
  const monday = reminder({ days: dayBit(1) })
  expect(saveReminder([monday], reminder(), null)).toBe('timeInUse')
  expect(saveReminder([monday], reminder({ days: dayBit(2) }), null)).toHaveLength(2)
  expect(saveReminder([monday], reminder(), monday)).toEqual([reminder()])
})

test('refuses more than 64 notifications a week', () => {
  const many = Array.from({ length: 64 }, (_, i) => reminder({ hour: 1 + Math.floor(i / 60), minute: i % 60 }))
  expect(saveReminder(many, reminder({ hour: 9 }), null)).toBe('tooMany')
  expect(saveReminder(many, reminder({ hour: 9, enabled: false }), null)).toHaveLength(65)
})

test('catches up on at most five missed minutes', () => {
  const at = (h: number, m: number, s = 0) => new Date(2026, 11, 14, h, m, s).getTime()
  const times = (last: number, now: number) => minutesToCheck(last, now).map((d) => d.getMinutes())
  expect(times(at(6, 0, 10), at(6, 0, 50))).toEqual([])
  expect(times(at(6, 0, 50), at(6, 2, 5))).toEqual([1, 2])
  expect(times(at(1, 0), at(6, 10))).toEqual([6, 7, 8, 9, 10])
})

test('rings on its weekdays', () => {
  const monday = new Date(2026, 11, 14, 6, 0)
  const sunday = new Date(2026, 11, 13, 6, 0)
  expect(ringsAt(reminder({ days: dayBit(1) }), monday)).toBe(true)
  expect(ringsAt(reminder({ days: dayBit(1) }), sunday)).toBe(false)
  expect(ringsAt(reminder({ days: dayBit(7) }), sunday)).toBe(true)
  expect(ringsAt(reminder({ enabled: false }), monday)).toBe(false)
  expect(daysLabel(everyDay)).toBe("Isan'andro")
  expect(daysLabel(dayBit(1) | dayBit(3))).toBe('Alatsinainy, Alarobia')
})
