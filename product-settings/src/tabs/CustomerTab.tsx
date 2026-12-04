import { useState } from 'react'
import { Check, Copy, Download, FileText, Film } from 'lucide-react'
import { useSettings } from '../settings/store'
import { Callout, NumberInput, SectionHeading, SettingCard, SettingRow } from '../components/ui'

function ReadonlyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="min-w-0 px-5 py-4">
      <div className="text-[12px] font-medium text-zinc-500">{label}</div>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[13.5px] text-zinc-900">{value}</span>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(value)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          aria-label={`Copy ${label}`}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  )
}

export default function CustomerTab() {
  const { values: v, set, changed } = useSettings()

  const download = () => {
    const body = `Version: ${v.licenseVersion}\nCustomer Key: ${v.customerKey}\nToken Key: ${v.tokenKey}\n`
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: 'customer-details.txt' })
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <SectionHeading title="Customer" description="License details for your tenant and how long session recordings are kept." />

      <SettingCard
        title="Customer Details"
        description="You will need the following information to update License."
        icon={<FileText className="h-3.5 w-3.5" />}
        action={
          <button
            onClick={download}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 px-3 text-[12.5px] font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Download className="h-3.5 w-3.5" /> Download
          </button>
        }
      >
        <div className="grid grid-cols-1 divide-y divide-zinc-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <ReadonlyField label="Version" value={v.licenseVersion} />
          <ReadonlyField label="Customer Key" value={v.customerKey} />
          <ReadonlyField label="Token Key" value={v.tokenKey} />
        </div>
      </SettingCard>

      <SettingCard title="Session recording files retention policy" description="Manage storage used by recorded sessions." icon={<Film className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Do you want us to delete session recording files?"
          info="When enabled, recordings older than the retention period are permanently deleted from storage."
          changed={changed.includes('deleteRecordings') || changed.includes('recordingRetentionDays')}
          control={
            <div role="radiogroup" className="flex gap-5">
              {['Yes', 'No'].map((opt) => (
                <label key={opt} className="flex cursor-pointer items-center gap-2 text-[13.5px] text-zinc-800">
                  <input
                    type="radio"
                    name="deleteRecordings"
                    checked={v.deleteRecordings === opt}
                    onChange={() => set('deleteRecordings', opt)}
                    className="h-4 w-4 cursor-pointer accent-brand"
                  />
                  {opt}
                </label>
              ))}
            </div>
          }
        >
          {v.deleteRecordings === 'Yes' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-3 py-2.5 text-[13px] text-zinc-600">
                Delete recordings older than
                <NumberInput value={v.recordingRetentionDays} onChange={(x) => set('recordingRetentionDays', x)} min={1} suffix="days" className="w-28" />
              </div>
              <Callout tone="amber">Deleted recordings cannot be recovered. Export any recordings you need for compliance first.</Callout>
            </div>
          )}
        </SettingRow>
      </SettingCard>
    </div>
  )
}
