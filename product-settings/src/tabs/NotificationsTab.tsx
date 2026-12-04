import { Mail } from 'lucide-react'
import { useSettings } from '../settings/store'
import { SettingCard, SettingRow, Toggle } from '../components/ui'

export default function NotificationsTab() {
  const { values: v, set, changed } = useSettings()
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SettingCard title="Email" icon={<Mail className="h-3.5 w-3.5" />}>
        <SettingRow
          title="External broadcast emails"
          description="Allow broadcast emails to be sent to recipients outside your organization's domain."
          info="When disabled, broadcast emails are only delivered to internal recipients."
          changed={changed.includes('externalBroadcastEmails')}
          control={<Toggle checked={v.externalBroadcastEmails} onChange={(x) => set('externalBroadcastEmails', x)} label="External broadcast emails" />}
        />
      </SettingCard>
    </div>
  )
}
