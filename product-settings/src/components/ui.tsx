import { useState, type ReactNode } from 'react'
import { ChevronDown, Info, Lock, X } from 'lucide-react'

export function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean
  onChange?: (v: boolean) => void
  disabled?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        checked ? 'bg-brand' : 'bg-zinc-300'
      } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}

export function Select({
  value,
  options,
  onChange,
  className = 'w-64',
}: {
  value: string
  options: string[]
  onChange: (v: string) => void
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full cursor-pointer appearance-none rounded-md border border-zinc-200 bg-white pr-9 pl-3 text-[13px] text-zinc-900 transition-colors hover:border-zinc-300 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
    </div>
  )
}

export function TextInput({
  value,
  onChange,
  className = 'w-64',
  placeholder,
  prefix,
  suffix,
  type = 'text',
  mono,
}: {
  value: string | number
  onChange: (v: string) => void
  className?: string
  placeholder?: string
  prefix?: ReactNode
  suffix?: ReactNode
  type?: string
  mono?: boolean
}) {
  return (
    <div
      className={`flex h-9 items-center rounded-md border border-zinc-200 bg-white transition-colors hover:border-zinc-300 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 ${className}`}
    >
      {prefix && <span className="pl-3 text-[13px] text-zinc-500">{prefix}</span>}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`h-full w-full min-w-0 bg-transparent px-3 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none ${mono ? 'font-mono text-[12px]' : ''}`}
      />
      {suffix && <span className="pr-3 text-[12px] whitespace-nowrap text-zinc-500">{suffix}</span>}
    </div>
  )
}

export function NumberInput({
  value,
  onChange,
  suffix,
  min = 0,
  className = 'w-36',
}: {
  value: number
  onChange: (v: number) => void
  suffix?: string
  min?: number
  className?: string
}) {
  return (
    <TextInput
      type="number"
      value={value}
      onChange={(v) => onChange(Math.max(min, Number(v) || 0))}
      suffix={suffix}
      className={className}
    />
  )
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex">
      <Info className="h-3.5 w-3.5 cursor-help text-zinc-500 transition-colors group-hover:text-zinc-700" />
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-md border border-zinc-300 bg-zinc-100 px-3 py-2 text-[12px] leading-relaxed font-normal text-zinc-800 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
        {text}
      </span>
    </span>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'blue' | 'green' | 'amber' }) {
  const tones = {
    neutral: 'bg-zinc-100 text-zinc-700 ring-zinc-200',
    blue: 'bg-brand/10 text-brand ring-brand/25',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function LockedBadge() {
  return (
    <Badge>
      <Lock className="h-3 w-3" /> Always on
    </Badge>
  )
}

/** A titled group of related settings rendered as a bordered card. */
export function SettingCard({
  title,
  description,
  icon,
  action,
  children,
}: {
  title: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <header className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4">
        <div className="flex items-start gap-3">
          {icon && (
            <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600">
              {icon}
            </span>
          )}
          <div>
            <h3 className="text-[14px] font-semibold text-zinc-900">{title}</h3>
            {description && <p className="mt-0.5 text-[13px] text-zinc-500">{description}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="divide-y divide-zinc-100">{children}</div>
    </section>
  )
}

/** A single setting: label + description on the left, control on the right. */
export function SettingRow({
  title,
  description,
  info,
  control,
  changed,
  children,
  badge,
}: {
  title: string
  description?: ReactNode
  info?: string
  control?: ReactNode
  changed?: boolean
  children?: ReactNode
  badge?: ReactNode
}) {
  return (
    <div className="relative px-5 py-4">
      {changed && <span className="absolute top-4 bottom-4 left-0 w-0.5 rounded-r bg-amber-400" aria-label="Unsaved change" />}
      <div className="flex items-start justify-between gap-8">
        <div className="min-w-0 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-[13.5px] font-medium text-zinc-900">{title}</span>
            {info && <InfoTip text={info} />}
            {badge}
          </div>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">{description}</p>}
        </div>
        {control && <div className="flex shrink-0 items-center pt-0.5">{control}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export function Callout({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'amber' }) {
  return (
    <div
      className={`flex gap-2.5 rounded-md border px-3 py-2.5 text-[12.5px] leading-relaxed ${
        tone === 'amber' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-zinc-200 bg-white text-zinc-600'
      }`}
    >
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

export function TagInput({
  values,
  onChange,
  placeholder,
  mono,
}: {
  values: string[]
  onChange: (v: string[]) => void
  placeholder?: string
  mono?: boolean
}) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const v = draft.trim()
    if (v && !values.includes(v)) onChange([...values, v])
    setDraft('')
  }
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-zinc-200 bg-white p-1.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
      {values.map((v) => (
        <span
          key={v}
          className={`inline-flex items-center gap-1 rounded border border-zinc-300 bg-zinc-100 py-0.5 pr-1 pl-2 text-[12px] text-zinc-800 ${mono ? 'font-mono' : ''}`}
        >
          {v}
          <button
            type="button"
            onClick={() => onChange(values.filter((x) => x !== v))}
            className="rounded p-0.5 text-zinc-500 hover:bg-zinc-300 hover:text-zinc-800"
            aria-label={`Remove ${v}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            add()
          } else if (e.key === 'Backspace' && !draft && values.length) {
            onChange(values.slice(0, -1))
          }
        }}
        onBlur={add}
        placeholder={placeholder}
        className={`h-7 min-w-40 flex-1 bg-transparent px-1.5 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none ${mono ? 'font-mono text-[12px]' : ''}`}
      />
    </div>
  )
}

export function Segmented({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-md border border-zinc-200 bg-zinc-100 p-0.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={`rounded px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
            value === o ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200' : 'text-zinc-600 hover:text-zinc-800'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

export function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-[17px] font-semibold tracking-tight text-zinc-900">{title}</h2>
      <p className="mt-1 text-[13px] text-zinc-500">{description}</p>
    </div>
  )
}
