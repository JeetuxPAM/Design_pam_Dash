import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'

// Dropdown that picks several values; picked ones show as removable chips.
export default function MultiSelect({
  label,
  value,
  onChange,
  options,
  invalid,
  placeholder = 'Select…',
}: {
  label: string
  value: string[]
  onChange: (v: string[]) => void
  options: string[]
  invalid?: boolean
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])
  const q = query.trim().toLowerCase()
  const shown = options.filter((o) => !q || o.toLowerCase().includes(q))

  return (
    <div ref={ref} className="relative">
      <div
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        tabIndex={0}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && (e.preventDefault(), setOpen(true))}
        className={`flex min-h-9 w-full cursor-pointer flex-wrap items-center gap-1.5 rounded-md border bg-white py-1 pr-9 pl-2 text-[13px] focus:ring-2 focus:outline-none ${
          invalid ? 'border-red-300 focus:ring-red-500/15' : open ? 'border-brand ring-2 ring-brand/15' : 'border-zinc-200 focus:border-brand focus:ring-brand/15'
        }`}
      >
        {value.length === 0 && <span className="px-1 text-zinc-400">{placeholder}</span>}
        {value.map((v) => (
          <span key={v} className="inline-flex h-6 items-center gap-1 rounded bg-brand/[0.08] pr-1 pl-2 text-[12.5px] font-medium text-brand">
            {v}
            <button
              type="button"
              aria-label={`Remove ${v}`}
              onClick={(e) => (e.stopPropagation(), toggle(v))}
              className="flex h-4 w-4 items-center justify-center rounded text-brand/70 hover:bg-brand/15 hover:text-brand"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <ChevronDown className={`pointer-events-none absolute top-[18px] right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>

      {open && (
        <div className="absolute top-full right-0 left-0 z-20 mt-1 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-[0_8px_24px_rgba(16,24,40,0.12)]">
          <div className="relative border-b border-zinc-100 p-2">
            <Search className="pointer-events-none absolute top-1/2 left-4.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users"
              aria-label="Search users"
              className="h-8 w-full rounded border border-zinc-200 pr-2 pl-7 text-[13px] placeholder:text-zinc-400 focus:border-brand focus:outline-none"
            />
          </div>
          <ul role="listbox" aria-multiselectable="true" className="max-h-56 overflow-y-auto py-1">
            {shown.map((o) => {
              const on = value.includes(o)
              return (
                <li key={o}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => toggle(o)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] text-zinc-800 hover:bg-zinc-50"
                  >
                    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${on ? 'border-brand bg-brand text-white' : 'border-zinc-300 bg-white'}`}>
                      {on && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    {o}
                  </button>
                </li>
              )
            })}
            {shown.length === 0 && <li className="px-3 py-3 text-[13px] text-zinc-500">No users match “{query}”</li>}
          </ul>
          <div className="flex items-center justify-between border-t border-zinc-100 px-3 py-2 text-[12px] text-zinc-500">
            <span>{value.length} selected</span>
            <span className="flex gap-3">
              {value.length > 0 && (
                <button type="button" onClick={() => onChange([])} className="font-medium hover:text-zinc-800">
                  Clear
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} className="font-medium text-brand hover:text-[#3f63e8]">
                Done
              </button>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
