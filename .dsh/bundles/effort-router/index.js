/**
 * Host half of the Dhaba effort router.
 *
 * On the first direct user request of a fresh top-level session, choose a
 * reasoning level from the task. A level chosen by hand before that first
 * request is kept. An explicit "use max effort" (or low/high) always applies.
 */

const DEFAULT_PROVIDER = 'commandcode'
const DEFAULT_MODELS = [
  'deepseek/deepseek-v4.1-flash',
  'deepseek/deepseek-v4-flash',
]
const LEVELS = new Set(['low', 'high', 'max'])

const EXPLICIT_PATTERNS = [
  /\b(?:use|set|switch to|run at|run with)\s+(?:the\s+)?(low|high|max)\s+(?:effort|reasoning)\b/i,
  /\b(?:effort|reasoning)(?:\s+level)?\s*[:=]\s*(low|high|max)\b/i,
  /\b(low|high|max)[\s-]+effort\b/i,
  /\beffort\s+(low|high|max)\b/i,
]

// Things that usually mean the job is worth the deepest setting: planning,
// review, save/format changes, debugging, balance, pacing, or broad edits.
const MAX_SIGNAL = /\b(plan|planning|review|audit|design|architecture|refactor|redesign|rebalance|balance|pacing|economy|migration|migrate|save|saving|data\s+loss|debug|root\s+cause|investigate|diagnose|diagnosis|why|intermittent|sometimes|flaky|race|performance|optimi[sz]e|slow|complex|complicated|hard|thorough|deep\s+dive|strategy|whole|across)\b/i
const BROAD_SIGNAL = /\b(?:every\s+(?:day|screen|file|page|item|thing|step|player|market|seed)|all\s+(?:the|of|these|those|files|screens|days|tests|things))\b/i
const TRIVIAL_SIGNAL = /\b(typo|typos|rename|wording|proofread|copy[-\s]?edit|spelling|punctuation)\b/i

/** Return an explicitly requested effort, if the message names one. */
export function explicitEffort(text) {
  for (const pattern of EXPLICIT_PATTERNS) {
    const match = text.match(pattern)
    if (match) return match[1].toLowerCase()
  }
  return undefined
}

/** Classify a task message as low, high, or max. */
export function classifyEffort(text) {
  const trimmed = text.trim()
  if (!trimmed) return 'high'
  const lower = trimmed.toLowerCase()
  if (trimmed.length <= 200 && TRIVIAL_SIGNAL.test(lower)) return 'low'
  if (MAX_SIGNAL.test(lower) || BROAD_SIGNAL.test(lower)) return 'max'
  if (trimmed.length > 600) return 'max'
  if (trimmed.length > 250 && /\n\s*(?:[-*]|\d+\.)\s+/.test(trimmed)) return 'max'
  return 'high'
}

function textOf(message) {
  const blocks = Array.isArray(message.content) ? message.content : []
  return blocks
    .filter(block => block && block.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n')
}

export function apply(ctx, config = {}) {
  const provider = config.provider ?? DEFAULT_PROVIDER
  const models = new Set(config.models ?? DEFAULT_MODELS)

  ctx.on('agent/inbox/inserted', ({ agent, message }) => {
    if (message?.source?.kind !== 'user') return
    if (!agent?.model || !agent?.session) return

    const header = agent.session.header
    if (header?.origin === 'subagent' || (header?.delegationDepth ?? 0) > 0) return

    const current = agent.model.current()
    if (!current || current.provider !== provider || !models.has(current.model)) return

    const text = textOf(message)
    const explicit = explicitEffort(text)
    if (!explicit) {
      // Keep a manual selection, and change only the first request of a new chat.
      if (current.reasoningEffort !== undefined) return
      if (agent.session.requestHeader?.() !== undefined) return
    }

    const effort = explicit ?? classifyEffort(text)
    if (!LEVELS.has(effort)) return

    try {
      agent.model.select({ ...current, reasoningEffort: effort })
    } catch (error) {
      // A failed selection must not break the message or the turn.
      console.warn('dhaba-effort-router: could not set effort', error)
    }
  })
}
