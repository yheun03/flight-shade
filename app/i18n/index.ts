import type { Language } from '../types/flight.ts'
import ko from './ko.ts'
import en from './en.ts'

export const I18N_MESSAGES = { ko, en }

export function translate(
  language: Language,
  key: string,
  values: Record<string, string | number> = {},
) {
  const message =
    I18N_MESSAGES[language]?.[key as keyof typeof ko] ?? ko[key as keyof typeof ko] ?? key
  return message.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match))
}

export function languageFromPath(pathname: string): Language {
  return /\/en\/?$/.test(pathname) ? 'en' : 'ko'
}

export function languagePath(base: string, language: Language) {
  return `${base}${language === 'en' ? 'en/' : ''}`
}
