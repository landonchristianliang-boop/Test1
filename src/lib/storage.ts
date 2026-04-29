import { useEffect, useState } from 'react'

export const STORAGE_KEYS = {
  wellness: 'mlsnl5_wellness',
  logs: 'mlsnl5_logs',
  matches: 'mlsnl5_matches',
  videos: 'mlsnl5_videos',
  diagnostic: 'mlsnl5_diagnostic',
  chat: 'mlsnl5_chat',
  ui: 'mlsnl5_ui',
  philosophy: 'mlsnl5_philosophy',
} as const

export function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function saveJSON<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // quota exceeded — silently ignore
  }
}

export function useLocalStorage<T>(
  key: string,
  initial: T,
): [T, (next: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => loadJSON(key, initial))

  useEffect(() => {
    saveJSON(key, state)
  }, [key, state])

  return [state, setState]
}
