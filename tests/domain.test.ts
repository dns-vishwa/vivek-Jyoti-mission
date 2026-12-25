import test from 'node:test'
import assert from 'node:assert/strict'
import { eventState, registrationState, youtubeId, googleMap, slugify } from '../src/lib/domain'

const start = new Date('2030-02-01T09:00:00Z')
const end = new Date('2030-02-01T12:00:00Z')
const event = { startAt: start, endAt: end }

test('event lifecycle and registration boundaries follow exact timestamps', () => {
  assert.equal(eventState(event, new Date(start.getTime() - 1)), 'upcoming')
  assert.equal(eventState(event, start), 'ongoing')
  assert.equal(eventState(event, end), 'completed')
  assert.equal(registrationState(event, end), 'closed')
  assert.equal(registrationState({ ...event, archived: true }, start), 'closed')
  assert.equal(registrationState({ ...event, published: false }, start), 'closed')
  assert.equal(registrationState({ ...event, lifecycle: 'cancelled' }, start), 'closed')
  assert.equal(registrationState({ ...event, lifecycle: 'upcoming' }, end), 'closed')
  assert.equal(registrationState({ ...event, registrationOpens: start }, new Date(start.getTime() - 1)), 'opens-later')
  assert.equal(registrationState({ ...event, registrationCloses: start }, start), 'closed')
})

test('media parsers accept only the supported URL hosts and paths', () => {
  const video = 'dQw4w9WgXcQ'
  for (const url of ['https://www.youtube.com/watch?v=', 'https://youtu.be/', 'https://www.youtube.com/shorts/']) assert.equal(youtubeId(url + video), video)
  for (const url of ['https://youtube.com.evil.invalid/watch?v=', 'http://youtu.be/', 'https://www.youtube.com/channels/']) assert.equal(youtubeId(url + video), null)
  assert.equal(googleMap('https://www.google.com/maps/embed?pb=test'), true)
  assert.equal(googleMap('https://www.google.com.example.net/maps/embed'), false)
  assert.equal(slugify(' Vivek Jyoti Cultural Conclave! '), 'vivek-jyoti-cultural-conclave')
})
