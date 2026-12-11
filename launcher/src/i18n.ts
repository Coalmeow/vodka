/**
 * Minimal, dependency-free i18n for the launcher UI.
 *
 * English is the source language: `locales/en.ts` defines the key set, and the
 * other locales are checked against it at compile time (a missing or extra key
 * fails `tsc`). The backend keeps sending English; see `backendText.ts` for how
 * its messages are localized on the way in.
 */
import { en, type TextKey } from './locales/en'
import { zhCN } from './locales/zh-CN'
import { zhTW } from './locales/zh-TW'

export type Locale = 'en' | 'zh-CN' | 'zh-TW'
export type { TextKey }
type Entry = string | { one: string; other: string }

/** Keys whose English entry has singular and plural forms. */
export type PluralKey = {
  [K in TextKey]: (typeof en)[K] extends { one: string; other: string } ? K : never
}[TextKey]

/** Keys with a plain string entry (everything except the plural entries). */
export type StaticKey = Exclude<TextKey, PluralKey>

export type Params = Record<string, string | number>

const STORAGE_KEY = 'vodka.locale'

const MESSAGES: Record<Locale, Record<TextKey, Entry>> = {
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
}

/** Languages offered in Settings -> Appearance, each shown in its own script. */
export const LOCALES: { id: Locale; name: StaticKey }[] = [
  { id: 'en', name: 'locale.en' },
  { id: 'zh-CN', name: 'locale.zh-CN' },
  { id: 'zh-TW', name: 'locale.zh-TW' },
]

function detectLocale(): Locale {
  const languages =
    typeof navigator === 'undefined'
      ? []
      : navigator.languages?.length
        ? navigator.languages
        : [navigator.language]
  for (const language of languages) {
    const tag = (language ?? '').toLowerCase()
    if (tag.startsWith('zh')) return /hant|tw|hk|mo/.test(tag) ? 'zh-TW' : 'zh-CN'
    if (tag.startsWith('en')) return 'en'
  }
  return 'en'
}

function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && saved in MESSAGES) return saved as Locale
  } catch {
    // Storage can be unavailable (private mode, sandboxed webview): fall back to detection.
  }
  return detectLocale()
}

let current: Locale = loadLocale()
const listeners = new Set<(locale: Locale) => void>()

function applyDocumentLang(): void {
  if (typeof document !== 'undefined') document.documentElement.lang = current
}
applyDocumentLang()

export function locale(): Locale {
  return current
}

export function setLocale(next: Locale): void {
  if (next === current) return
  current = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Not being able to remember the choice is not worth interrupting the user for.
  }
  applyDocumentLang()
  for (const listener of listeners) listener(next)
}

/** Subscribes to language changes; returns the unsubscribe function. */
export function onLocaleChange(listener: (locale: Locale) => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function format(template: string, params?: Params): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name]
    return value === undefined ? match : String(value)
  })
}

/** Translates a static key. */
export function t(key: StaticKey, params?: Params): string {
  return format(MESSAGES[current][key] as string, params)
}

/** Translates a key with singular and plural forms. */
export function tn(key: PluralKey, count: number, params?: Params): string {
  const entry = MESSAGES[current][key] as Entry
  const template = typeof entry === 'string' ? entry : current === 'en' && count === 1 ? entry.one : entry.other
  return format(template, { count, ...params })
}

/**
 * Translates a key that is built at runtime (metadata from `controls.ts`, the
 * settings definitions, backend messages). Unknown keys fall back to the
 * English source text, so new backend strings keep working untranslated.
 */
export function td(key: string, fallback: string, params?: Params): string {
  const entry = (MESSAGES[current] as Record<string, Entry | undefined>)[key]
  if (entry === undefined) return fallback
  return format(typeof entry === 'string' ? entry : entry.other, params)
}

/** Formats a count for display, with the active locale's digit grouping. */
export function formatNumber(value: number): string {
  return value.toLocaleString(current)
}
