export const TIME_ZONE = 'America/Santiago'

const chileClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export function chileMidnight(year: number, day: number) {
  const target = Date.UTC(year, 11, day)
  let time = target

  // Convert the calendar date using Santiago's actual offset on that date.
  for (let attempt = 0; attempt < 3; attempt++) {
    const parts = chileClock.formatToParts(time)
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((item) => item.type === type)?.value)
    const wallTime = Date.UTC(
      part('year'), part('month') - 1, part('day'), part('hour'), part('minute'), part('second'),
    )
    if (wallTime === target) return time
    time += target - wallTime
  }
  return time
}

export function countdownParts(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1_000))
  return [
    { value: Math.floor(seconds / 86_400), label: 'Días' },
    { value: Math.floor(seconds / 3_600) % 24, label: 'Horas' },
    { value: Math.floor(seconds / 60) % 60, label: 'Min' },
    { value: seconds % 60, label: 'Seg' },
  ]
}

export function readProgress(key: string, dayCount: number): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(saved)) {
      return saved.filter((day): day is number => Number.isInteger(day) && day >= 1 && day <= dayCount)
    }
  } catch {
    // Private browsing or an old entry can make storage unavailable.
  }
  return []
}
