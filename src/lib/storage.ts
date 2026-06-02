import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'qurban:'

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStore<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // storage may be unavailable (private mode, quota) — fail silently
  }
}

/**
 * A localStorage-backed state hook that stays in sync across tabs and across
 * components in the same tab (via a custom event).
 */
export function useLocalStorage<T>(key: string, initial: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readStore(key, initial))

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFIX + key) {
        setValue(readStore(key, initial))
      }
    }
    const onLocal = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      if (detail === key) setValue(readStore(key, initial))
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('qurban:store', onLocal as EventListener)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('qurban:store', onLocal as EventListener)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === 'function' ? (next as (p: T) => T)(prev) : next
        writeStore(key, resolved)
        window.dispatchEvent(new CustomEvent('qurban:store', { detail: key }))
        return resolved
      })
    },
    [key],
  )

  return [value, update]
}

export const STORE_KEYS = {
  settings: 'settings',
  journal: 'journal',
  fasting: 'fasting',
  confession: 'confession',
  communion: 'communion',
  rule: 'rule',
} as const
