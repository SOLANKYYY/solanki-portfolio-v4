import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { nightProbe } from '../src/scene/materials.js'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import vm from 'node:vm'
import test from 'node:test'
import { build } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { contact, education, experience, hackathons, profile, projects, skillGroups } from '../src/data/portfolio.js'
import { INTRO_STORAGE_KEY, rememberIntro, shouldPlayIntro, wordFlight } from '../src/lib/intro.js'
import { submitContact, validateContact } from '../src/lib/contactForm.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.join(root, 'package.json'))
const valid = { name: '  Test Visitor  ', email: ' visitor@example.test ', subject: ' Portfolio collaboration ', message: ' A sufficiently detailed test message. ' }

test('invalid contact details return field errors; valid details accept whitespace', () => {
  assert.deepEqual(Object.keys(validateContact({ name: ' ', email: 'invalid', subject: 'Hi', message: 'short' })), ['name', 'email', 'subject', 'message'])
  assert.deepEqual(validateContact(valid), {})
})

test('Formspree receives all four named, trimmed fields and the abort signal', async () => {
  const controller = new AbortController()
  let calls = 0
  const result = await submitContact(contact.formEndpoint, valid, {
    signal: controller.signal,
    request: async (endpoint, options) => {
      calls++
      assert.equal(endpoint, contact.formEndpoint)
      assert.equal(options.method, 'POST')
      assert.equal(options.headers.Accept, 'application/json')
      assert.equal(options.signal, controller.signal)
      assert.deepEqual(Object.fromEntries(options.body), Object.fromEntries(Object.entries(valid).map(([key, value]) => [key, value.trim()])))
      return { ok: true, json: async () => ({ ok: true }) }
    },
  })
  assert.equal(calls, 1)
  assert.equal(result.ok, true)
})

test('field errors stay actionable and unsuccessful responses never become success', async () => {
  await assert.rejects(submitContact(contact.formEndpoint, valid, {
    request: async () => ({ ok: false, status: 422, json: async () => ({ errors: [{ field: 'email', message: 'Email address is invalid.' }] }) }),
  }), error => error.fields.email === 'Email address is invalid.' && /invalid/.test(error.message))
  await assert.rejects(submitContact(contact.formEndpoint, valid, {
    request: async () => ({ ok: false, status: 429, json: async () => { throw new Error('No JSON') } }),
  }), /Too many attempts/)
  await assert.rejects(submitContact(contact.formEndpoint, valid, {
    request: async () => ({ ok: false, status: 503, json: async () => ({}) }),
  }), /could not be sent/)
})

test('network failures and aborts propagate for the drawer to display', async () => {
  await assert.rejects(submitContact(contact.formEndpoint, valid, {
    request: async () => { throw new TypeError('Network unavailable') },
  }), TypeError)
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(submitContact(contact.formEndpoint, valid, {
    signal: controller.signal,
    request: async (_, options) => { options.signal.throwIfAborted() },
  }), error => error.name === 'AbortError')
})

function withWindow(value, callback) {
  const previous = globalThis.window
  globalThis.window = value
  try { callback() } finally {
    if (previous === undefined) delete globalThis.window
    else globalThis.window = previous
  }
}

test('intro plays once and honors reduced motion, deep links, and blocked storage', () => {
  const storage = new Map()
  const browser = { matchMedia: () => ({ matches: false }), location: { hash: '' }, localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) } }
  withWindow(browser, () => {
    assert.equal(shouldPlayIntro(), true)
    rememberIntro()
    assert.equal(storage.get(INTRO_STORAGE_KEY), 'seen')
    assert.equal(shouldPlayIntro(), false)
    storage.clear()
    browser.location.hash = '#terminal'
    assert.equal(shouldPlayIntro(), false)
    browser.location.hash = ''
    browser.matchMedia = () => ({ matches: true })
    assert.equal(shouldPlayIntro(), false)
    browser.matchMedia = () => ({ matches: false })
    browser.localStorage = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
    assert.equal(shouldPlayIntro(), true)
    assert.doesNotThrow(rememberIntro)
  })
})

test('word-flight geometry starts at the source and settles in the measured slot', () => {
  const source = { left: 260, top: 320, width: 240, height: 80 }
  const target = { left: 60, top: 170, width: 480, height: 160 }
  const flight = wordFlight(source, target)
  assert.equal(target.left + flight.x, source.left)
  assert.equal(target.top + flight.y, source.top)
  assert.equal(target.width * flight.scaleX, source.width)
  assert.equal(target.height * flight.scaleY, source.height)
  assert.equal(wordFlight(source, { ...target, width: 0 }), null)
})

test('the rendered document follows all seven sections and preserves profile content', async () => {
  const compiled = await build({
    absWorkingDir: root,
    entryPoints: ['src/App.jsx'],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime', 'framer-motion', 'lucide-react'],
    loader: { '.css': 'empty' },
    logLevel: 'silent',
  })
  const module = { exports: {} }
  vm.runInNewContext(compiled.outputFiles[0].text, { module, exports: module.exports, require, console, process })
  const html = renderToStaticMarkup(React.createElement(module.exports.default))
  const ids = [...html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(ids, ['hero', 'about', 'experience', 'arsenal', 'projects', 'terminal', 'contact'])
  assert.equal((html.match(/<h1\b/g) || []).length, 1)
  const escape = value => renderToStaticMarkup(React.createElement('span', null, value)).slice(6, -7)
  const content = [profile.bio, profile.dob, profile.location, ...education.flatMap(item => [item.institution, item.degree, item.stat]), ...experience.flatMap(item => [item.title, item.org, item.period, item.detail]), ...hackathons.flatMap(item => [item.title, item.period, item.detail]), ...skillGroups.flatMap(group => group.skills), ...projects.map(project => project.title)]
  content.forEach(value => assert.ok(html.includes(escape(value)), 'Missing source content: ' + value))
  assert.ok(html.includes('download="Solanki_Om_Narendra_CV.pdf"'))
  assert.ok(html.includes('Send a Message'))
  assert.ok(!html.includes('class="contact-modal-form"'), 'The contact form must remain outside the static page')
  assert.ok(!html.includes('action="' + contact.formEndpoint + '"'))
})

test('night environment uses linear HDR radiance and finite texels', () => {
  const probe = nightProbe()
  assert.ok(probe.image.data instanceof Float32Array)
  assert.ok(probe.image.data.every(Number.isFinite))
  assert.ok(probe.image.data.some(value => value > 1))
  assert.equal(probe.image.width, 2 * probe.image.height)
  probe.dispose()
})

test('local artwork and static fallback are WebP assets', () => {
  for (const name of ['orbit', 'helix', 'pulse', 'fjord']) {
    const bytes = readFileSync(path.join(root, 'public', name + '.webp'))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    assert.ok(bytes.length > 1000)
  }
})

test('each project has a unique repository and the featured demos use HTTPS', () => {
  assert.equal(new Set(projects.map(project => project.github)).size, projects.length)
  projects.forEach(project => assert.match(project.github, /^https:\/\/github.com\/SOLANKYYY\//))
  for (const name of ['RetinaBridge', 'Flat & Fork']) {
    assert.equal(new URL(projects.find(p => p.title === name).live).protocol, 'https:')
  }
})
