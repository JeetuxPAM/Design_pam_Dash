import { Video } from 'lucide-react'
import { useSettings } from '../settings/store'
import { SettingCard, SettingRow, Toggle } from '../components/ui'

export default function DashboardTab() {
  const { values: v, set, changed } = useSettings()
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SettingCard title="Session monitoring" description="Record and watch privileged user sessions." icon={<Video className="h-3.5 w-3.5" />}>
        <SettingRow
          title="User session recording"
          description="Record user sessions so they can be replayed from the dashboard."
          info="Recordings are kept according to the retention policy on the Customer tab."
          changed={changed.includes('userSessionRecording')}
          control={<Toggle checked={v.userSessionRecording} onChange={(x) => set('userSessionRecording', x)} label="User session recording" />}
        />
        <SettingRow
          title="User live stream"
          description="Let administrators watch active user sessions in real time."
          info="End users can be notified while they are being watched; see Resource Settings."
          changed={changed.includes('userLiveStream')}
          control={<Toggle checked={v.userLiveStream} onChange={(x) => set('userLiveStream', x)} label="User live stream" />}
        />
      </SettingCard>
    </div>
  )
}
