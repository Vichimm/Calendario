import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync } from 'node:fs'
import { calendar } from '../src/calendar.config.ts'
import { chileMidnight, countdownParts, dateInChile, daysTogether, readProgress } from '../src/calendar-time.ts'

test('Cada regalo se desbloquea al cambiar de fecha en Santiago', () => {
  assert.equal(calendar.days.length, 24)
  for (let day = 1; day <= 24; day++) {
    const release = chileMidnight(calendar.year, day)
    const date = `${calendar.year}-12-${String(day).padStart(2, '0')}`
    assert.equal(dateInChile(release), date)
    assert.notEqual(dateInChile(release - 1), date)
  }
})

test('La cuenta regresiva se redondea hacia arriba y se detiene en cero', () => {
  const values = (time) => countdownParts(time).map((part) => part.value)
  assert.deepEqual(values(90_060_001), [1, 1, 1, 1])
  assert.deepEqual(values(-1), [0, 0, 0, 0])
})

test('El contador de pareja usa días civiles y rechaza fechas futuras o inválidas', () => {
  assert.equal(daysTogether('2026-05-01', '2026-12-17'), 230)
  assert.equal(daysTogether('2026-05-01', '2026-05-01'), 0)
  assert.equal(daysTogether('2024-02-29', '2024-03-01'), 1)
  assert.equal(daysTogether('2026-05-01', '2026-04-30'), null)
  assert.equal(daysTogether('2026-02-29', '2026-04-30'), null)
  assert.equal(daysTogether('', '2026-04-30'), null)
})

test('Se recuperan los registros de la versión anterior aunque haya datos dañados', () => {
  let saved = '[1,5,5,13,24,25,-1,2.5,"17"]'
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => saved },
  })
  try {
    assert.deepEqual(readProgress('adviento:2026:regalos', 24), [1, 5, 13, 24])
    saved = '{'
    assert.deepEqual(readProgress('adviento:2026:regalos', 24), [])
    globalThis.localStorage.getItem = () => { throw new Error('Almacenamiento deshabilitado') }
    assert.deepEqual(readProgress('adviento:2026:regalos', 24), [])
  } finally {
    delete globalThis.localStorage
  }
})

test('Los regalos y la galería final hacen referencia a fotos y archivos disponibles', () => {
  const albums = calendar.days.flatMap(({ extra }) => extra?.type === 'photos' ? extra.ids : [])
  for (const id of [...albums, ...calendar.final.photos]) {
    const photo = calendar.photos[id]
    assert.ok(photo, id)
    for (const image of [photo.src, photo.thumbnail].filter(Boolean)) {
      assert.ok(existsSync('public' + image), image)
    }
  }
  assert.ok(existsSync('public' + calendar.song.src))
})
