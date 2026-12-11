import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, Upload, X } from 'lucide-react'

export default function Modal({
  title,
  onClose,
  onSubmit,
  submitLabel = 'Add',
  children,
  wide,
}: {
  title: string
  onClose: () => void
  onSubmit: () => void
  submitLabel?: string
  children: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`flex max-h-[88vh] w-full ${wide ? 'max-w-[880px]' : 'max-w-[680px]'} flex-col rounded-xl bg-white shadow-[0_24px_48px_rgba(16,24,40,0.18)]`}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4">
          <h2 className="text-[19px] font-semibold tracking-tight text-zinc-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-2">{children}</div>
        <div className="flex justify-end gap-2 border-t border-zinc-100 px-6 py-4">
          <button type="button" onClick={onClose} className="h-9 rounded-md border border-zinc-200 px-4 text-[13px] font-medium text-zinc-700 hover:bg-zinc-50">
            Cancel
          </button>
          <button type="button" onClick={onSubmit} className="h-9 rounded-md bg-brand px-5 text-[13px] font-medium text-white hover:bg-[#3f63e8]">
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------- Dialog form pieces (label on the left, control on the right) ----------

export const ctl =
  'w-full rounded-md border bg-white px-3 text-[13px] text-zinc-800 placeholder:text-zinc-400 focus:ring-2 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-400'
export const okCtl = 'border-zinc-200 focus:border-brand focus:ring-brand/15'
export const badCtl = 'border-red-300 focus:border-red-400 focus:ring-red-500/15'

export function Row({ label, required, error, hint, children, top }: { label: string; required?: boolean; error?: string; hint?: ReactNode; children: ReactNode; top?: boolean }) {
  return (
    <div className={`grid grid-cols-[170px_1fr] gap-4 py-2 ${top ? 'items-start' : 'items-center'}`}>
      <span className={`text-[13px] font-medium text-zinc-800 ${top ? 'pt-2' : ''}`}>
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      <div>
        {children}
        {error ? <p className="mt-1.5 text-[12px] text-red-600">{error}</p> : hint && <p className="mt-1.5 text-[12px] leading-5 text-zinc-500">{hint}</p>}
      </div>
    </div>
  )
}

export function DInput(props: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; invalid?: boolean; disabled?: boolean; label?: string }) {
  const { value, onChange, placeholder, type = 'text', invalid, disabled, label } = props
  return (
    <input
      aria-label={label}
      type={type}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${ctl} h-9 ${invalid ? badCtl : okCtl}`}
    />
  )
}

export function DSelect({ value, onChange, options, invalid, label }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; invalid?: boolean; label?: string }) {
  return (
    <div className="relative">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${ctl} ${invalid ? badCtl : okCtl} h-9 appearance-none pr-9 ${value ? '' : 'text-zinc-400'}`}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
    </div>
  )
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-start gap-2.5 text-[13px] leading-5 text-zinc-700">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 accent-brand" />
      <span>{children}</span>
    </label>
  )
}

// A PEM block you can paste or load from a file.
export function PemField({ label, value, onChange, placeholder, error }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; error?: string }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'paste' | 'upload'>('paste')
  const load = async (file?: File) => {
    if (!file) return
    onChange(await file.text())
    setMode('paste')
  }
  return (
    <div className="py-2">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[13px] font-medium text-zinc-800">
          {label}
          <span className="ml-0.5 text-red-500">*</span>
        </span>
        <div className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5">
          <button
            type="button"
            onClick={() => setMode('paste')}
            className={`h-7 rounded-[5px] px-3 text-[12px] font-medium ${mode === 'paste' ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-zinc-500 hover:text-zinc-800'}`}
          >
            Paste
          </button>
          <button
            type="button"
            onClick={() => (setMode('upload'), fileRef.current?.click())}
            className={`inline-flex h-7 items-center gap-1 rounded-[5px] px-3 text-[12px] font-medium ${mode === 'upload' ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-zinc-500 hover:text-zinc-800'}`}
          >
            Upload <Upload className="h-3 w-3 text-brand" />
          </button>
        </div>
      </div>
      <input ref={fileRef} type="file" accept=".pem,.crt,.cer,.key" className="hidden" onChange={(e) => load(e.target.files?.[0])} />
      <textarea
        aria-label={label}
        value={value}
        rows={4}
        spellCheck={false}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }}
        className={`${ctl} ${error ? badCtl : okCtl} resize-y py-2 text-[12.5px] leading-5`}
      />
      {error && <p className="mt-1.5 text-[12px] text-red-600">{error}</p>}
    </div>
  )
}
