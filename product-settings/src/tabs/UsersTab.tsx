import { Bell, Lock, Timer, UserPlus } from 'lucide-react'
import { useSettings, type Settings } from '../settings/store'
import { NumberInput, SectionHeading, SettingCard, SettingRow, Toggle } from '../components/ui'

export default function UsersTab() {
  const { values: v, set, changed } = useSettings()
  const c = (...k: (keyof Settings)[]) => k.some((x) => changed.includes(x))
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SectionHeading title="Users" description="Session timeouts, account lockout, onboarding and session summaries for every user." />

      <SettingCard title="User Session Timeout" icon={<Timer className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Session Timeout"
          description="Sign users out after this many hours."
          changed={c('sessionTimeout')}
          control={<NumberInput value={v.sessionTimeout} onChange={(x) => set('sessionTimeout', x)} min={1} suffix="hrs" />}
        />
        <SettingRow
          title="Enable Session Expiry Warning"
          description="Warn users shortly before their session times out."
          info="Users see a prompt to extend their session before they are signed out."
          changed={c('sessionExpiryWarning')}
          control={<Toggle checked={v.sessionExpiryWarning} onChange={(x) => set('sessionExpiryWarning', x)} label="Enable Session Expiry Warning" />}
        />
      </SettingCard>

      <SettingCard
        title="User Locking"
        description="Lock accounts after repeated failed sign-in attempts."
        icon={<Lock className="h-3.5 w-3.5" />}
      >
        <SettingRow
          title="Enable Auto User Locking"
          description="Apply the lockout rules below automatically."
          changed={c('autoUserLocking')}
          control={<Toggle checked={v.autoUserLocking} onChange={(x) => set('autoUserLocking', x)} label="Enable Auto User Locking" />}
        />
        <div className={v.autoUserLocking ? 'divide-y divide-zinc-100' : 'pointer-events-none divide-y divide-zinc-100 opacity-50'}>
          <SettingRow
            title="Maximum Failed Login Attempts"
            info="Number of failed attempts allowed within the lockout timeframe before the account is locked."
            changed={c('maxFailedAttempts')}
            control={<NumberInput value={v.maxFailedAttempts} onChange={(x) => set('maxFailedAttempts', x)} min={1} suffix="attempts" />}
          />
          <SettingRow
            title="Lockout Timeframe"
            info="Window in which failed attempts are counted."
            changed={c('lockoutTimeframe')}
            control={<NumberInput value={v.lockoutTimeframe} onChange={(x) => set('lockoutTimeframe', x)} min={1} suffix="min" />}
          />
          <SettingRow
            title="Account Lockout Duration"
            info="How long a locked account stays locked before it can sign in again."
            changed={c('lockoutDuration')}
            control={<NumberInput value={v.lockoutDuration} onChange={(x) => set('lockoutDuration', x)} min={1} suffix="min" />}
          />
        </div>
      </SettingCard>

      <SettingCard title="User Onboarding" icon={<UserPlus className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Enable User Auto Registration"
          description="Create a PAM account automatically the first time a user signs in."
          info="Applies to users authenticated through your configured identity provider."
          changed={c('autoRegistration')}
          control={<Toggle checked={v.autoRegistration} onChange={(x) => set('autoRegistration', x)} label="Enable User Auto Registration" />}
        />
      </SettingCard>

      <SettingCard title="Session Summary Notification" icon={<Bell className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Enable Session Summary Notification"
          description="Send users a summary after each privileged session ends."
          info="The summary includes the resource, duration and key activity of the session."
          changed={c('sessionSummaryNotify')}
          control={<Toggle checked={v.sessionSummaryNotify} onChange={(x) => set('sessionSummaryNotify', x)} label="Enable Session Summary Notification" />}
        />
      </SettingCard>
    </div>
  )
}
