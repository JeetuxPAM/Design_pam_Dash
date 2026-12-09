import { useState } from 'react'
import Modal, { Check, DInput, Row } from './Modal'

const classes = [
  { id: 'upper', label: 'Uppercase letters (A–Z)' },
  { id: 'lower', label: 'Lowercase letters (a–z)' },
  { id: 'digits', label: 'Numbers (0–9)' },
  { id: 'symbols', label: 'Symbols (!@#$…)' },
] as const

export default function PolicyModal({ existing, onClose, onAdd }: { existing: string[]; onClose: () => void; onAdd: (name: string) => void }) {
  const [name, setName] = useState('')
  const [min, setMin] = useState('16')
  const [max, setMax] = useState('32')
  const [use, setUse] = useState<Record<string, boolean>>({ upper: true, lower: true, digits: true, symbols: true })
  const [exclude, setExclude] = useState('')
  const [err, setErr] = useState<Record<string, string>>({})

  const submit = () => {
    const e: Record<string, string> = {}
    const n = name.trim()
    const lo = Number(min)
    const hi = Number(max)
    if (!n) e.name = 'Required'
    else if (existing.includes(n)) e.name = 'A policy with this name already exists'
    if (!Number.isInteger(lo) || lo < 8) e.min = 'At least 8'
    if (!Number.isInteger(hi) || hi < lo || hi > 256) e.max = `Between ${Number.isInteger(lo) ? lo : 8} and 256`
    if (!Object.values(use).some(Boolean)) e.use = 'Pick at least one character type'
    setErr(e)
    if (Object.keys(e).length) return
    onAdd(n)
  }

  return (
    <Modal title="New Password Policy" onClose={onClose} onSubmit={submit} submitLabel="Create policy">
      <p className="mb-2 text-[13px] text-zinc-500">Rules for the passwords PAM generates. It's also added under Policy › Password Policy.</p>
      <Row label="Policy name" required error={err.name}>
        <DInput label="Policy name" value={name} onChange={(v) => (setName(v), setErr((x) => ({ ...x, name: '' })))} placeholder="e.g. Billing app – 20 chars" invalid={!!err.name} />
      </Row>
      <Row label="Length" required error={err.min || err.max}>
        <div className="flex items-center gap-2">
          <div className="w-24">
            <DInput label="Minimum length" type="number" value={min} onChange={(v) => (setMin(v), setErr((x) => ({ ...x, min: '' })))} invalid={!!err.min} />
          </div>
          <span className="text-[13px] text-zinc-500">to</span>
          <div className="w-24">
            <DInput label="Maximum length" type="number" value={max} onChange={(v) => (setMax(v), setErr((x) => ({ ...x, max: '' })))} invalid={!!err.max} />
          </div>
          <span className="text-[13px] text-zinc-500">characters</span>
        </div>
      </Row>
      <Row label="Must include" required error={err.use} top>
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          {classes.map((c) => (
            <Check key={c.id} checked={!!use[c.id]} onChange={(v) => (setUse((u) => ({ ...u, [c.id]: v })), setErr((x) => ({ ...x, use: '' })))}>
              {c.label}
            </Check>
          ))}
        </div>
      </Row>
      <Row label="Exclude characters" hint="Optional. Characters the target rejects, e.g. quotes or spaces.">
        <DInput label="Exclude characters" value={exclude} onChange={setExclude} placeholder={'e.g. \' " ` \\'} />
      </Row>
    </Modal>
  )
}
