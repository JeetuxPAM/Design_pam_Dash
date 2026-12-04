import { Mail } from 'lucide-react'
import { useSettings } from '../settings/store'
import { SectionHeading, SettingCard, SettingRow, Toggle } from '../components/ui'

export default function NotificationsTab() {
  const { values: v, set, changed } = useSettings()
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SectionHeading title="Notifications" description="Control which emails are sent outside your organization." />

      <SettingCard title="External Broadcast Emails" icon={<Mail className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Enable External Broadcast Emails"
          description="Allow broadcast emails to be sent to recipients outside your organization's domain."
          info="When disabled, broadcast emails are only delivered to internal recipients."
          changed={changed.includes('externalBroadcastEmails')}
          control={<Toggle checked={v.externalBroadcastEmails} onChange={(x) => set('externalBroadcastEmails', x)} label="Enable External Broadcast Emails" />}
        />
      </SettingCard>
    </div>
  )
}
