import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'


export const defaults = {
  // Customer
  licenseVersion: '2.7.3',
  customerKey: '10015',
  tokenKey: 'g01y458ykjgel445-v1.1',
  deleteRecordings: 'No',
  recordingRetentionDays: 90,

  // Resources
  expiryAction: 'Show to End User',
  requireReason: true,
  createLocalAccount: false,
  deleteLocalAccount: false,
  showDetails: true,
  autoGrant: true,
  liveStreamNotify: true,
  expiryNotify: true,
  expiryNotifyDays: 3,
  dbGui: true,

  // Thick client
  tcSshEnabled: true,
  tcSshIp: 'localhost',
  tcSshPort: 2222,
  tcRdpEnabled: true,
  tcRdpIp: 'localhost',
  tcRdpPort: 3389,
  tcDbSharedEnabled: true,
  tcDbSharedIp: '127.0.0.1',
  tcDbPortFrom: 10000,
  tcDbPortTo: 11000,
  tcPgEnabled: true,
  tcPgIp: 'localhost',
  tcPgPort: 5432,
  tcPgCertValidity: 20,
  tcWebAgent: true,
  tcRdsFlow: true,
  tcWebProxyEnabled: true,
  tcWebProxyIp: 'localhost',
  tcWebProxyPort: 8080,

  // SSH proxy
  sshTunnelEnabled: false,

  // Users
  sessionTimeout: 3,
  sessionExpiryWarning: true,
  maxFailedAttempts: 5,
  lockoutTimeframe: 1,
  lockoutDuration: 1,
  autoUserLocking: false,
  autoRegistration: false,
  sessionSummaryNotify: true,

  // Dashboard
  userSessionRecording: false,
  userLiveStream: true,

  // Notifications
  externalBroadcastEmails: false,
}

export type Settings = typeof defaults
type Key = keyof Settings

type Ctx = {
  values: Settings
  set: <K extends Key>(key: K, value: Settings[K]) => void
  changed: Key[]
  save: () => void
  discard: () => void
  savedAt: Date | null
}

const SettingsContext = createContext<Ctx | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Settings>(defaults)
  const [values, setValues] = useState<Settings>(defaults)
  const [savedAt, setSavedAt] = useState<Date | null>(null)

  const set = useCallback(<K extends Key>(key: K, value: Settings[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
  }, [])

  const changed = useMemo(
    () => (Object.keys(values) as Key[]).filter((k) => JSON.stringify(values[k]) !== JSON.stringify(saved[k])),
    [values, saved],
  )

  const ctx = useMemo<Ctx>(
    () => ({
      values,
      set,
      changed,
      save: () => {
        setSaved(values)
        setSavedAt(new Date())
      },
      discard: () => setValues(saved),
      savedAt,
    }),
    [values, set, changed, saved, savedAt],
  )

  return <SettingsContext.Provider value={ctx}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
