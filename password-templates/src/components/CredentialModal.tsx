import { useState } from 'react'
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react'
import Modal, { Check, DInput, DSelect, PemField, Row, ctl, okCtl } from './Modal'

type Flow = 'standard' | 'ad' | 'mtls'
type Tab = 'password' | 'key' | 'extra' | 'advance'

const flows: { value: Flow; label: string }[] = [
  { value: 'standard', label: 'Standard (vaulted)' },
  { value: 'ad', label: 'Active Directory User' },
  { value: 'mtls', label: 'mTLS' },
]
const directories = ['corp.example.com', 'emea.corp.example.com', 'lab.local']
const AD_USERNAME = 'ACTIVE_DIRECTORY_USER'

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-brand' : 'bg-zinc-300'}`}
    >
      <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
    </button>
  )
}

export default function CredentialModal({ existing, onClose, onAdd }: { existing: string[]; onClose: () => void; onAdd: (displayName: string) => void }) {
  const [flow, setFlow] = useState<Flow>('standard')
  const [display, setDisplay] = useState('')
  const [username, setUsername] = useState('')
  const [tab, setTab] = useState<Tab>('password')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [complete, setComplete] = useState(false)
  const [key, setKey] = useState('')
  const [extra, setExtra] = useState([{ k: '', v: '' }])
  const [directory, setDirectory] = useState('')
  const [ou, setOu] = useState('')
  const [createMissing, setCreateMissing] = useState(false)
  const [saveToVault, setSaveToVault] = useState(true)
  const [cert, setCert] = useState('')
  const [clientKey, setClientKey] = useState('')
  const [err, setErr] = useState<Record<string, string>>({})

  const isAd = flow === 'ad'
  const tabs: { id: Tab; label: string }[] = [
    { id: 'password', label: 'Password' },
    { id: 'key', label: 'Key' },
    { id: 'extra', label: 'Extra Parameters' },
    ...(isAd ? [{ id: 'advance' as Tab, label: 'Advance' }] : []),
  ]

  const changeFlow = (v: Flow) => {
    setFlow(v)
    setErr({})
    setTab(v === 'ad' ? 'advance' : 'password')
  }
  const clear = (k: string) => setErr((e) => ({ ...e, [k]: '' }))

  const submit = () => {
    const e: Record<string, string> = {}
    const name = display.trim()
    if (!name) e.display = 'Required'
    else if (existing.includes(name)) e.display = 'A system user with this name already exists'
    if (!isAd && !username.trim()) e.username = 'Required'
    if (flow === 'mtls') {
      if (!cert.includes('BEGIN')) e.cert = 'Paste or upload a PEM certificate'
      if (!clientKey.includes('BEGIN')) e.clientKey = 'Paste or upload a PEM private key'
    }
    if (isAd && !directory) {
      e.directory = 'Choose an Active Directory'
      setTab('advance')
    }
    setErr(e)
    if (Object.values(e).some(Boolean)) return
    onAdd(name)
  }

  return (
    <Modal title="Add New Credentials" onClose={onClose} onSubmit={submit}>
      <Row label="Credential Flow">
        <DSelect label="Credential Flow" value={flow} onChange={(v) => changeFlow(v as Flow)} options={flows} />
      </Row>
      <Row label="Display Username" required error={err.display}>
        <DInput label="Display Username" value={display} onChange={(v) => (setDisplay(v), clear('display'))} placeholder="Enter your system display username" invalid={!!err.display} />
      </Row>
      <Row label="Username" required error={err.username}>
        <DInput
          label="Username"
          value={isAd ? AD_USERNAME : username}
          disabled={isAd}
          onChange={(v) => (setUsername(v), clear('username'))}
          placeholder="Enter your system username"
          invalid={!!err.username}
        />
      </Row>

      {flow === 'mtls' ? (
        <div className="mt-2">
          <PemField label="Client Certificate" value={cert} onChange={(v) => (setCert(v), clear('cert'))} placeholder={'-----BEGIN CERTIFICATE-----\n…'} error={err.cert} />
          <PemField label="Client Key" value={clientKey} onChange={(v) => (setClientKey(v), clear('clientKey'))} placeholder={'-----BEGIN PRIVATE KEY-----\n…'} error={err.clientKey} />
        </div>
      ) : (
        <>
          <div role="tablist" className="mt-3 mb-2 flex gap-6 border-b border-zinc-200">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 pb-2.5 text-[13.5px] font-medium transition-colors ${
                  tab === t.id ? 'border-brand text-brand' : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'password' && (
            <>
              <Row label="Password">
                <div className="relative">
                  <input
                    aria-label="Password"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isAd ? 'Generated by the password policy' : 'Enter your password'}
                    disabled={isAd}
                    className={`${ctl} ${okCtl} h-9 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-zinc-500 hover:text-zinc-800"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Row>
              {!isAd && (
                <Row label="Mark as Complete" hint="Turn on once the password is set on the target as well.">
                  <Toggle on={complete} onChange={setComplete} label="Mark as Complete" />
                </Row>
              )}
            </>
          )}

          {tab === 'key' && (
            <Row label="Private key" top hint="Optional. For accounts that sign in with an SSH key.">
              <textarea
                aria-label="Private key"
                value={key}
                rows={4}
                spellCheck={false}
                onChange={(e) => setKey(e.target.value)}
                placeholder={'-----BEGIN OPENSSH PRIVATE KEY-----\n…'}
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }}
                className={`${ctl} ${okCtl} resize-y py-2 text-[12.5px] leading-5`}
              />
            </Row>
          )}

          {tab === 'extra' && (
            <div className="space-y-2 py-2">
              {extra.map((p, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_36px] gap-2">
                  <DInput label={`Parameter ${i + 1} name`} value={p.k} onChange={(v) => setExtra((x) => x.map((r, j) => (j === i ? { ...r, k: v } : r)))} placeholder="Name, e.g. domain" />
                  <DInput label={`Parameter ${i + 1} value`} value={p.v} onChange={(v) => setExtra((x) => x.map((r, j) => (j === i ? { ...r, v } : r)))} placeholder="Value" />
                  <button
                    type="button"
                    aria-label="Remove parameter"
                    onClick={() => setExtra((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [{ k: '', v: '' }]))}
                    className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setExtra((x) => [...x, { k: '', v: '' }])} className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:text-[#3f63e8]">
                <Plus className="h-3.5 w-3.5" /> Add parameter
              </button>
            </div>
          )}

          {tab === 'advance' && isAd && (
            <>
              <p className="my-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-[13px] leading-5 text-sky-900">
                <span className="font-semibold">Note:</span> The end user logs in with their dashboard username. If they don’t exist in the chosen Active Directory, PAM can create the account
                using the AD attribute mappings, with a policy-generated password. Creating accounts requires an LDAPS connection.
              </p>
              <Row label="Active Directory" required error={err.directory}>
                <DSelect
                  label="Active Directory"
                  value={directory}
                  onChange={(v) => (setDirectory(v), clear('directory'))}
                  invalid={!!err.directory}
                  options={[{ value: '', label: 'Select an Active Directory' }, ...directories.map((d) => ({ value: d, label: d }))]}
                />
              </Row>
              <Row label="Target OU" hint="Optional. Where new accounts are created.">
                <DInput label="Target OU" value={ou} onChange={setOu} placeholder="e.g. OU=PAM,DC=corp,DC=com" />
              </Row>
              <div className="grid grid-cols-[170px_1fr] gap-4 py-2">
                <span />
                <div className="space-y-2.5">
                  <Check checked={createMissing} onChange={setCreateMissing}>
                    Create user in target resource if the user is missing
                  </Check>
                  <Check checked={saveToVault} onChange={setSaveToVault}>
                    Save the users in the password vault after creating them
                  </Check>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </Modal>
  )
}
