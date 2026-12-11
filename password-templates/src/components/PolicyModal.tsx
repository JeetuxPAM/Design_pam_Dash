import { useState, type ReactNode } from 'react'
import Modal, { DInput, DSelect, badCtl, ctl, okCtl } from './Modal'

// Same fields as Policy › Password Policy › Add Password Policy.
const rules = [
  { id: 'lower', label: 'Require Lowercase Letter' },
  { id: 'upper', label: 'Require Uppercase Letter' },
  { id: 'number', label: 'Require Number (0-9)' },
  { id: 'username', label: 'Can contain Username' },
  { id: 'email', label: 'Can contain Email or part of it' },
  { id: 'firstName', label: 'Can contain First Name' },
  { id: 'lastName', label: 'Can contain Last Name' },
  { id: 'special', label: 'Require special symbols' },
] as const
type RuleId = (typeof rules)[number]['id']

const assignOptions = [
  { value: '', label: 'Select…' },
  { value: 'template', label: 'This rotation template' },
  { value: 'all-users', label: 'All system users' },
  { value: 'groups', label: 'System user groups' },
]

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1.5 block text-[13px] text-zinc-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-[12px] text-red-600">{error}</span>}
    </div>
  )
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[13px] text-zinc-800">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? 'bg-brand' : 'bg-zinc-300'}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-4' : ''}`} />
      </button>
      {label}
    </label>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return <h3 className="mb-4 text-[14px] font-semibold text-zinc-900">{children}</h3>
}

export default function PolicyModal({ existing, onClose, onAdd }: { existing: string[]; onClose: () => void; onAdd: (name: string) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [min, setMin] = useState('8')
  const [max, setMax] = useState('20')
  const [on, setOn] = useState<Record<RuleId, boolean>>({
    lower: true,
    upper: true,
    number: true,
    username: false,
    email: false,
    firstName: false,
    lastName: false,
    special: false,
  })
  const [assigned, setAssigned] = useState('template')
  const [err, setErr] = useState<Record<string, string>>({})
  const clear = (k: string) => setErr((e) => ({ ...e, [k]: '' }))

  const submit = () => {
    const e: Record<string, string> = {}
    const n = name.trim()
    const lo = Number(min)
    const hi = Number(max)
    if (!n) e.name = 'Required'
    else if (existing.includes(n)) e.name = 'A policy with this name already exists'
    if (!description.trim()) e.description = 'Required'
    if (!min.trim() || !Number.isInteger(lo) || lo < 8) e.min = 'At least 8'
    if (!max.trim() || !Number.isInteger(hi) || hi < lo || hi > 256) e.max = `Between ${Number.isInteger(lo) && lo >= 8 ? lo : 8} and 256`
    if (!assigned) e.assigned = 'Required'
    setErr(e)
    if (Object.keys(e).length) return
    onAdd(n)
  }

  return (
    <Modal wide title="Add Password Policy" onClose={onClose} onSubmit={submit} submitLabel="Save">
      <section className="pt-1 pb-5">
        <Heading>Password Rules</Heading>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <Field label="Name" required error={err.name}>
            <DInput label="Name" value={name} onChange={(v) => (setName(v), clear('name'))} placeholder="Input password policy name" invalid={!!err.name} />
          </Field>
          <Field label="Description" required error={err.description}>
            <textarea
              aria-label="Description"
              rows={2}
              value={description}
              onChange={(e) => (setDescription(e.target.value), clear('description'))}
              placeholder="Input password policy description."
              className={`${ctl} ${err.description ? badCtl : okCtl} block resize-y py-2`}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Min length (in Characters)" required error={err.min}>
              <DInput label="Min length" type="number" value={min} onChange={(v) => (setMin(v), clear('min'))} invalid={!!err.min} />
            </Field>
            <Field label="Max length (in Characters)" required error={err.max}>
              <DInput label="Max length" type="number" value={max} onChange={(v) => (setMax(v), clear('max'))} invalid={!!err.max} />
            </Field>
          </div>
        </div>

        <p className="mt-5 mb-3 text-[13px] text-zinc-700">Password complexity</p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          {rules.map((r) => (
            <Switch key={r.id} label={r.label} on={on[r.id]} onChange={(v) => setOn((o) => ({ ...o, [r.id]: v }))} />
          ))}
        </div>
      </section>

      <section className="border-t border-zinc-100 pt-5 pb-4">
        <Heading>Scope &amp; Assignment</Heading>
        <div className="grid grid-cols-2 gap-x-6">
          <Field label="Assigned To" required error={err.assigned}>
            <DSelect label="Assigned To" value={assigned} onChange={(v) => (setAssigned(v), clear('assigned'))} options={assignOptions} invalid={!!err.assigned} />
          </Field>
        </div>
      </section>
    </Modal>
  )
}
