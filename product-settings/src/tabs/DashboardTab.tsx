import { Radio, Video } from 'lucide-react'
import { useSettings } from '../settings/store'
import { SectionHeading, SettingCard, SettingRow, Toggle } from '../components/ui'

export default function DashboardTab() {
  const { values: v, set, changed } = useSettings()
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SectionHeading title="Dashboard" description="Recording and live monitoring of user sessions." />

      <SettingCard title="Session Recording" icon={<Video className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Enable User Session Recording"
          description="Record user sessions so they can be replayed from the dashboard."
          info="Recordings are kept according to the retention policy on the Customer tab."
          changed={changed.includes('userSessionRecording')}
          control={<Toggle checked={v.userSessionRecording} onChange={(x) => set('userSessionRecording', x)} label="Enable User Session Recording" />}
        />
      </SettingCard>

      <SettingCard title="Live Streaming" icon={<Radio className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Enable User Live Stream"
          description="Let administrators watch active user sessions in real time."
          info="End users can be notified while they are being watched; see Resource Settings."
          changed={changed.includes('userLiveStream')}
          control={<Toggle checked={v.userLiveStream} onChange={(x) => set('userLiveStream', x)} label="Enable User Live Stream" />}
        />
      </SettingCard>
    </div>
  )
}
