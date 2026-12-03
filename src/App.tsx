import { useState } from 'react'
import { Check, Settings2 } from 'lucide-react'
import AppShell from './components/AppShell'
import { SettingsProvider, useSettings, type Settings } from './settings/store'
import CustomerTab from './tabs/CustomerTab'
import ResourceSettingsTab from './tabs/ResourceSettingsTab'
import UsersTab from './tabs/UsersTab'
import DashboardTab from './tabs/DashboardTab'
import NotificationsTab from './tabs/NotificationsTab'

type TabId = 'customer' | 'resources' | 'users' | 'dashboard' | 'notifications'

const tabKeys: Record<Exclude<TabId, 'resources'>, (keyof Settings)[]> = {
  customer: ['licenseVersion', 'customerKey', 'tokenKey', 'deleteRecordings', 'recordingRetentionDays'],
  users: ['sessionTimeout', 'sessionExpiryWarning', 'maxFailedAttempts', 'lockoutTimeframe', 'lockoutDuration', 'autoUserLocking', 'autoRegistration', 'sessionSummaryNotify'],
  dashboard: ['userSessionRecording', 'userLiveStream'],
  notifications: ['externalBroadcastEmails'],
}
const tabOf = (k: keyof Settings): TabId =>
  (Object.keys(tabKeys) as (keyof typeof tabKeys)[]).find((t) => tabKeys[t].includes(k)) ?? 'resources'

const tabs: { id: TabId; label: string }[] = [
  { id: 'customer', label: 'Customer' },
  { id: 'resources', label: 'Resource Settings' },
  { id: 'users', label: 'Users' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'notifications', label: 'Notifications' },
]

function ProductSettings() {
  const [tab, setTab] = useState<TabId>('customer')
  const { changed, save, discard, savedAt } = useSettings()
  const dirty = changed.length > 0

  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b border-zinc-200 bg-white px-8 pt-6">
        <div className="text-[12px] text-zinc-500">
          Settings <span className="mx-1.5 text-zinc-300">/</span> <span className="text-zinc-800">Product Settings</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10">
              <Settings2 className="h-5 w-5 text-brand" />
            </span>
            <div>
              <h1 className="text-[21px] font-semibold tracking-tight text-zinc-900">Product Settings</h1>
              <p className="text-[13px] text-zinc-500">Tenant-wide configuration for access, users and alerts.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!dirty && savedAt && (
              <span className="mr-2 flex items-center gap-1.5 text-[12px] text-emerald-600">
                <Check className="h-3.5 w-3.5" /> Saved at {savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              onClick={discard}
              disabled={!dirty}
              className="h-9 rounded-md border border-zinc-200 bg-white px-4 text-[13px] font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Discard
            </button>
            <button
              onClick={save}
              disabled={!dirty}
              className="h-9 rounded-md bg-brand px-4 text-[13px] font-medium text-white shadow-sm hover:bg-[#3f63e8] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none"
            >
              Save changes{dirty ? ` (${changed.length})` : ''}
            </button>
          </div>
        </div>
        <div role="tablist" className="mt-6 -mb-px flex gap-6">
          {tabs.map((t) => {
            const active = t.id === tab
            const pending = changed.some((k) => tabOf(k) === t.id)
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 border-b-2 pt-1 pb-3 text-[14px] font-medium transition-colors ${
                  active ? 'border-brand text-brand' : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                {t.label}
                {pending && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-label="Unsaved changes" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 px-8 py-8">
        {tab === 'customer' && <CustomerTab />}
        {tab === 'resources' && <ResourceSettingsTab />}
        {tab === 'users' && <UsersTab />}
        {tab === 'dashboard' && <DashboardTab />}
        {tab === 'notifications' && <NotificationsTab />}
      </div>

      {dirty && (
        <div className="sticky bottom-0 border-t border-zinc-200 bg-white/95 px-8 py-3 shadow-[0_-4px_12px_rgba(16,24,40,0.05)] backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] text-zinc-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {changed.length} unsaved {changed.length === 1 ? 'change' : 'changes'}
            </span>
            <div className="flex gap-2">
              <button onClick={discard} className="h-8 rounded-md px-3 text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
                Discard
              </button>
              <button onClick={save} className="h-8 rounded-md bg-brand px-3.5 text-[13px] font-medium text-white hover:bg-[#3f63e8]">
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <SettingsProvider>
      <AppShell>
        <ProductSettings />
      </AppShell>
    </SettingsProvider>
  )
}
