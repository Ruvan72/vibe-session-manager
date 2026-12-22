// Free-text search for a phrase in titles, repo/worktree/branch names, folders and the conversation:
// prompts, replies and pasted text (spec 3.5). Tool calls and their output are not searched.

import type { SearchHit } from '../shared/types.ts'

export interface SearchDoc {
  id: string
  /** Fields shown in the list; a match here needs no snippet. */
  meta: string[]
  /** Conversation text: the prompts, then replies and pasted text. Both parts only grow, so the count changes whenever text is added. */
  texts: string[]
}

interface Text {
  raw: string
  /** Same string as raw when it has no capitals, so it is not stored twice. */
  lower: string
}

interface Indexed {
  sig: string
  meta: string
  texts: Text[]
}

export function tokenize(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean)
}

/**
 * The words of a query as a pattern for the phrase: spaces or tabs between two of them, but no line break.
 * The archive's reader marks matches one line of text at a time, so a phrase over two lines could not be shown.
 */
export function phrasePattern(query: string): string | null {
  const words = tokenize(query)
  return words.length ? words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^\\S\\r\\n]+') : null
}

/** Finds the phrase in lowercased text: where it starts and how long it is there. Null for an empty query. */
function phraseFinder(query: string): ((lower: string) => { at: number; len: number } | null) | null {
  const words = tokenize(query)
  if (!words.length) return null
  if (words.length === 1) {
    return (lower) => {
      const at = lower.indexOf(words[0])
      return at < 0 ? null : { at, len: words[0].length }
    }
  }
  const re = new RegExp(phrasePattern(query)!, 'u')
  // Most texts do not have the first word, and looking for that is much faster than the pattern.
  return (lower) => {
    if (!lower.includes(words[0])) return null
    const m = re.exec(lower)
    return m ? { at: m.index, len: m[0].length } : null
  }
}

function snippet(raw: string, at: number, len: number, width = 60): string {
  const start = Math.max(0, at - width)
  const end = Math.min(raw.length, at + len + width)
  const body = raw.slice(start, end).replace(/\s+/g, ' ').trim()
  return (start > 0 ? '…' : '') + body + (end < raw.length ? '…' : '')
}

function toText(raw: string): Text {
  const lower = raw.toLowerCase()
  return { raw, lower: lower === raw ? raw : lower }
}

export class SearchIndex {
  private docs = new Map<string, Indexed>()

  /** Returns true if the searchable content changed. Texts only grow, so count + last text identify them. */
  set(doc: SearchDoc): boolean {
    const meta = doc.meta.join('\n')
    const sig = `${meta}\0${doc.texts.length}\0${doc.texts[doc.texts.length - 1] ?? ''}`
    const prev = this.docs.get(doc.id)
    if (prev?.sig === sig) return false
    // Reuse the lowercase copies of texts that were already indexed; only new texts are lowercased.
    const known = new Map(prev?.texts.map((t) => [t.raw, t]))
    this.docs.set(doc.id, { sig, meta: meta.toLowerCase(), texts: doc.texts.map((raw) => known.get(raw) ?? toText(raw)) })
    return true
  }

  delete(id: string): boolean {
    return this.docs.delete(id)
  }

  /**
   * The whole query must occur as one phrase: its words in that order, next to each other on one line of
   * the conversation, or within one of the listed fields.
   */
  search(query: string): SearchHit[] {
    const find = phraseFinder(query)
    if (!find) return []
    const hits: SearchHit[] = []
    for (const [id, d] of this.docs) {
      if (find(d.meta)) {
        hits.push({ id, snippet: null })
        continue
      }
      for (const t of d.texts) {
        const m = find(t.lower)
        if (!m) continue
        // Lowercasing can change the length of a few characters; then the raw offsets do not line up.
        hits.push({ id, snippet: snippet(t.raw.length === t.lower.length ? t.raw : t.lower, m.at, m.len) })
        break
      }
    }
    return hits
  }
}
