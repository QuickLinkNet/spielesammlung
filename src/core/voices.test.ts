import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickVoice } from './voices.ts'

const v = (name: string, lang = 'de-DE', localService = true) => ({ name, lang, localService })

test('Edge: natürliche Online-Stimme schlägt Desktop-Stimme', () => {
  const voices = [v('Microsoft Hedda - German (Germany)'), v('Microsoft Katja Online (Natural) - German (Germany)', 'de-DE', false)]
  assert.equal(pickVoice(voices)?.name, voices[1].name)
})

test('Chrome: Google Deutsch schlägt lokale Windows-Stimme', () => {
  const voices = [v('Microsoft Stefan - German (Germany)'), v('Google Deutsch', 'de-DE', false), v('Google US English', 'en-US', false)]
  assert.equal(pickVoice(voices)?.name, 'Google Deutsch')
})

test('iPad: erweiterte Anna statt Spaßstimmen', () => {
  const voices = [v('Oma'), v('Flo'), v('Anna'), v('Anna (Erweitert)')]
  assert.equal(pickVoice(voices)?.name, 'Anna (Erweitert)')
  assert.equal(pickVoice([v('Oma'), v('Anna')])?.name, 'Anna')
})

test('ohne Internet nur Offline-Stimmen, ohne Deutsch keine Stimme', () => {
  const voices = [v('Google Deutsch', 'de-DE', false), v('Anna')]
  assert.equal(pickVoice(voices, true)?.name, 'Anna')
  assert.equal(pickVoice([v('Samantha', 'en-US')]), undefined)
  assert.equal(pickVoice([v('Deutsch', 'de_DE')])?.name, 'Deutsch')
})
