import { useState, useEffect } from 'react'
import { supabase, supabaseEnabled } from './supabase.js'

export const KEY = {
  WELLNESS:   'mlsnl4:wellness',
  SESSIONS:   'mlsnl4:sessions',
  DECISIONS:  'mlsnl4:decisions',
  MATCHES:    'mlsnl4:matches',
  VIDEOS:     'mlsnl4:videos',
  DIAGNOSTIC: 'mlsnl4:diagnostic',
}

function getDeviceId() {
  let id = localStorage.getItem('mlsnl4:deviceId')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('mlsnl4:deviceId', id)
  }
  return id
}

export function getLocal(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function setLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

async function pushToSupabase(key, value) {
  if (!supabaseEnabled) return
  try {
    await supabase.from('user_state').upsert(
      {
        device_id: getDeviceId(),
        state_key: key,
        state_value: value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'device_id,state_key' }
    )
  } catch {}
}

async function pullFromSupabase(key) {
  if (!supabaseEnabled) return null
  try {
    const { data } = await supabase
      .from('user_state')
      .select('state_value')
      .eq('device_id', getDeviceId())
      .eq('state_key', key)
      .single()
    return data?.state_value ?? null
  } catch {
    return null
  }
}

export function useStored(key, fallback) {
  const [value, setValue] = useState(() => getLocal(key, fallback))
  const [loaded, setLoaded] = useState(false)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    async function hydrate() {
      const local = getLocal(key, null)
      if (local !== null) {
        setValue(local)
        setLoaded(true)
        return
      }
      if (supabaseEnabled) {
        setSyncing(true)
        const cloud = await pullFromSupabase(key)
        if (cloud !== null) {
          setLocal(key, cloud)
          setValue(cloud)
        }
        setSyncing(false)
      }
      setLoaded(true)
    }
    hydrate()
  }, [key])

  async function persist(newValue) {
    const resolved = typeof newValue === 'function' ? newValue(value) : newValue
    setValue(resolved)
    setLocal(key, resolved)
    pushToSupabase(key, resolved)
  }

  return [value, persist, loaded, syncing]
}
