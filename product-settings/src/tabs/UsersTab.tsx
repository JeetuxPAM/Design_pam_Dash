import { Lock, Timer, UserPlus } from 'lucide-react'
import { useSettings, type Settings } from '../settings/store'
import { NumberInput, SettingCard, SettingRow, Toggle } from '../components/ui'

export default function UsersTab() {
  const { values: v, set, changed } = useSettings()
  const c = (...k: (keyof Settings)[]) => k.some((x) => changed.includes(x))
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SettingCard title="Sessions" icon={<Timer className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Session timeout"
          description="Sign users out after this many hours."
          changed={c('sessionTimeout')}
          control={<NumberInput value={v.sessionTimeout} onChange={(x) => set('sessionTimeout', x)} min={1} suffix="hrs" />}
        />
        <SettingRow
          title="Session expiry warning"
          description="Warn users shortly before their session times out."
          info="Users see a prompt to extend their session before they are signed out."
          changed={c('sessionExpiryWarning')}
          control={<Toggle checked={v.sessionExpiryWarning} onChange={(x) => set('sessionExpiryWarning', x)} label="Session expiry warning" />}
        />
      </SettingCard>

      <SettingCard
        title="Account lockout"
        description="Lock accounts after repeated failed sign-in attempts."
        icon={<Lock className="h-3.5 w-3.5" />}
      >
        <SettingRow
          title="Lock accounts automatically"
          description="Apply the lockout rules below automatically."
          changed={c('autoUserLocking')}
          control={<Toggle checked={v.autoUserLocking} onChange={(x) => set('autoUserLocking', x)} label="Lock accounts automatically" />}
        />
        {v.autoUserLocking && (
        <div className="divide-y divide-zinc-100">
          <SettingRow
            title="Maximum failed sign-in attempts"
            info="Number of failed attempts allowed within the lockout timeframe before the account is locked."
            changed={c('maxFailedAttempts')}
            control={<NumberInput value={v.maxFailedAttempts} onChange={(x) => set('maxFailedAttempts', x)} min={1} suffix="attempts" />}
          />
          <SettingRow
            title="Lockout timeframe"
            info="Window in which failed attempts are counted."
            changed={c('lockoutTimeframe')}
            control={<NumberInput value={v.lockoutTimeframe} onChange={(x) => set('lockoutTimeframe', x)} min={1} suffix="min" />}
          />
          <SettingRow
            title="Lockout duration"
            info="How long a locked account stays locked before it can sign in again."
            changed={c('lockoutDuration')}
            control={<NumberInput value={v.lockoutDuration} onChange={(x) => set('lockoutDuration', x)} min={1} suffix="min" />}
          />
        </div>
        )}
      </SettingCard>

      <SettingCard title="Onboarding & notifications" icon={<UserPlus className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Auto-register new users"
          description="Create a PAM account automatically the first time a user signs in."
          info="Applies to users authenticated through your configured identity provider."
          changed={c('autoRegistration')}
          control={<Toggle checked={v.autoRegistration} onChange={(x) => set('autoRegistration', x)} label="Auto-register new users" />}
        />
        <SettingRow
          title="Session summary notification"
          description="Send users a summary after each privileged session ends."
          info="The summary includes the resource, duration and key activity of the session."
          changed={c('sessionSummaryNotify')}
          control={<Toggle checked={v.sessionSummaryNotify} onChange={(x) => set('sessionSummaryNotify', x)} label="Session summary notification" />}
        />
      </SettingCard>
    </div>
  )
}
