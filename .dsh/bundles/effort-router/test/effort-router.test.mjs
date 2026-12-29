import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, classifyEffort, explicitEffort } from '../index.js'

const provider = 'commandcode'
const model = 'deepseek/deepseek-v4.1-flash'

function harness({ current, header = {}, requestHeader, source = 'user' } = {}) {
  let listener
  let selection = current ?? { provider, model }
  const selected = []
  const agent = {
    session: {
      header,
      requestHeader: () => requestHeader,
    },
    model: {
      current: () => selection,
      select: next => {
        selected.push(next)
        selection = next
      },
    },
  }
  apply({ on: (name, fn) => { assert.equal(name, 'agent/inbox/inserted'); listener = fn } }, {})
  const send = (text, { messageSource = source } = {}) => listener({
    agent,
    message: {
      source: { kind: messageSource },
      content: text === null ? [] : [{ type: 'text', text }],
    },
  })
  return { agent, send, selected, get selection() { return selection } }
}

test('classifies ordinary game requests as high', () => {
  assert.equal(classifyEffort('Add a button to the Today tab that shows yesterday’s cups.'), 'high')
  assert.equal(classifyEffort('Fix the shop button so it opens on a phone.'), 'high')
  assert.equal(classifyEffort(''), 'high')
})

test('classifies short wording jobs as low', () => {
  assert.equal(classifyEffort('Fix the typo in the README.'), 'low')
  assert.equal(classifyEffort('Rename the label to Stock up.'), 'low')
})

test('classifies hard and broad jobs as max', () => {
  assert.equal(classifyEffort('The shop button sometimes does not open on a phone.'), 'max')
  assert.equal(classifyEffort('Review the save migration and why old stalls fail.'), 'max')
  assert.equal(classifyEffort('Balance the tea price and pacing past day 100.'), 'max')
  assert.equal(classifyEffort('Update every screen to match the old game.'), 'max')
  assert.equal(classifyEffort('x'.repeat(601)), 'max')
  assert.equal(classifyEffort('Please handle these:\n- first item\n- second item\n' + 'x'.repeat(250)), 'max')
})

test('reads explicit effort instructions', () => {
  assert.equal(explicitEffort('Please use max effort for this.'), 'max')
  assert.equal(explicitEffort('effort: low'), 'low')
  assert.equal(explicitEffort('run with high reasoning'), 'high')
  assert.equal(explicitEffort('I like high prices'), undefined)
})

test('sets high on the first request of a fresh session', () => {
  const h = harness()
  h.send('Add a button to the Today tab.')
  assert.deepEqual(h.selected, [{ provider, model, reasoningEffort: 'high' }])
})

test('sets low and max from the first request', () => {
  const low = harness()
  low.send('Fix the typo in the README.')
  assert.equal(low.selection.reasoningEffort, 'low')

  const max = harness()
  max.send('Plan the save migration and investigate the intermittent freeze.')
  assert.equal(max.selection.reasoningEffort, 'max')
})

test('does not change a later message', () => {
  const h = harness()
  h.send('Add a small button.')
  assert.equal(h.selected.length, 1)
  h.send('Now balance the prices.')
  assert.equal(h.selected.length, 1)
  assert.equal(h.selection.reasoningEffort, 'high')
})

test('keeps a manual selection made before the first message', () => {
  const h = harness({
    current: { provider, model, reasoningEffort: 'low' },
  })
  h.send('Plan the save migration and investigate the intermittent freeze.')
  assert.equal(h.selected.length, 0)
  assert.equal(h.selection.reasoningEffort, 'low')
})

test('honors an explicit effort even in an existing session', () => {
  const h = harness({ requestHeader: {} })
  h.send('Use max effort for this one.')
  assert.deepEqual(h.selected, [{ provider, model, reasoningEffort: 'max' }])
})

test('leaves existing sessions without an explicit effort alone', () => {
  const h = harness({ requestHeader: {} })
  h.send('Balance the prices.')
  assert.equal(h.selected.length, 0)
})

test('ignores subagents, non-user messages, other models, and empty content', () => {
  const sub = harness({ header: { origin: 'subagent' } })
  sub.send('Plan the save migration.')
  assert.equal(sub.selected.length, 0)

  const machine = harness()
  machine.send('Plan the save migration.', { messageSource: 'goal' })
  assert.equal(machine.selected.length, 0)

  const other = harness({ current: { provider: 'deepseek', model: 'deepseek-flash' } })
  other.send('Plan the save migration.')
  assert.equal(other.selected.length, 0)

  const empty = harness()
  empty.send(null)
  assert.equal(empty.selected[0].reasoningEffort, 'high')
})
