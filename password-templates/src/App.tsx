import { useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, Check, ChevronDown, KeyRound, Plus, Search, SearchX } from 'lucide-react'
import AppShell from './components/AppShell'

type Category = 'cloud' | 'network'

type Template = {
  id: string
  name: string
  description: string
  category: Category
  logo: ReactNode
}

const categories: { id: Category; label: string }[] = [
  { id: 'cloud', label: 'Cloud & identity providers' },
  { id: 'network', label: 'Network devices' },
]

// Simple brand-coloured marks so each card is recognisable at a glance.
const EntraLogo = (
  <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
    <path d="M16 3 4 23l12 6V3Z" fill="#1490df" />
    <path d="M16 3v26l12-6L16 3Z" fill="#0f6cbd" />
  </svg>
)
const AwsLogo = (
  <span className="flex flex-col items-center leading-none" aria-hidden>
    <span className="text-[15px] font-semibold tracking-tight text-[#232f3e]">aws</span>
    <svg viewBox="0 0 28 6" className="-mt-0.5 h-1.5 w-6">
      <path d="M1 1.5c7 4 17 4 25 0" fill="none" stroke="#ff9900" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  </span>
)
const FortiLogo = (
  <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    {[0, 1, 2].flatMap((r) =>
      [0, 1, 2].map((c) =>
        r === 1 && c === 1 ? null : <rect key={`${r}${c}`} x={c * 9.5} y={r * 9.5} width="8.5" height="8.5" rx="1.5" fill="#da291c" />,
      ),
    )}
  </svg>
)

const templates: Template[] = [
  {
    id: 'entra',
    name: 'Microsoft Entra ID',
    description: "Resets a user's password in Microsoft Entra ID through the Graph API.",
    category: 'cloud',
    logo: EntraLogo,
  },
  {
    id: 'aws-iam',
    name: 'AWS IAM (Console)',
    description: "Rotates an IAM user's console password and signs out active sessions.",
    category: 'cloud',
    logo: AwsLogo,
  },
  {
    id: 'fortigate',
    name: 'FortiGate firewall',
    description: 'Changes an administrator password on a FortiGate appliance over SSH.',
    category: 'network',
    logo: FortiLogo,
  },
]

const CUSTOM = 'custom'

function TemplateCard({
  selected,
  onSelect,
  logo,
  name,
  description,
  dashed,
}: {
  selected: boolean
  onSelect: () => void
  logo: ReactNode
  name: string
  description: string
  dashed?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`group relative flex h-full flex-col items-start gap-4 rounded-lg border bg-white p-5 text-left transition-[border-color,box-shadow] ${
        selected
          ? 'border-brand ring-2 ring-brand/15'
          : `${dashed ? 'border-dashed border-zinc-300' : 'border-zinc-200'} hover:border-zinc-300 hover:shadow-[0_2px_8px_rgba(16,24,40,0.06)]`
      }`}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-lg border ${
          dashed ? 'border-brand/20 bg-brand/[0.06] text-brand' : 'border-zinc-100 bg-zinc-50'
        }`}
      >
        {logo}
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] leading-5 font-medium text-zinc-900">{name}</span>
        <span className="mt-1 line-clamp-2 block text-[13px] leading-5 text-zinc-500">{description}</span>
      </span>
      {selected && (
        <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white">
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
    </button>
  )
}

function Section({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex items-baseline gap-2">
        <h2 className="text-[16px] leading-6 font-semibold tracking-tight text-zinc-900">{title}</h2>
        {count !== undefined && <span className="text-[13px] text-zinc-400">{count}</span>}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">{children}</div>
    </section>
  )
}

function AddPasswordTemplate() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | Category>('all')
  const [selected, setSelected] = useState<string | null>(null)

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return categories
      .filter((c) => filter === 'all' || filter === c.id)
      .map((c) => ({
        ...c,
        items: templates.filter(
          (t) => t.category === c.id && (!q || t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)),
        ),
      }))
      .filter((g) => g.items.length > 0)
  }, [query, filter])

  const chosen = selected === CUSTOM ? 'Custom template' : templates.find((t) => t.id === selected)?.name

  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b border-zinc-200 bg-white px-8 pt-6 pb-6">
        <a href="#" onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 hover:text-brand">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Password Templates
        </a>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10">
            <KeyRound className="h-5 w-5 text-brand" />
          </span>
          <div>
            <h1 className="text-[24px] leading-8 font-semibold tracking-tight text-zinc-900">Add Password Template</h1>
            <p className="text-[13.5px] text-zinc-500">Choose how passwords for this kind of system user are rotated.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-8 px-8 py-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates"
              aria-label="Search templates"
              className="h-9 w-full rounded-md border border-zinc-200 bg-white pr-3 pl-9 text-[13px] placeholder:text-zinc-400 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none"
            />
          </div>
          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'all' | Category)}
              aria-label="Category"
              className="h-9 appearance-none rounded-md border border-zinc-200 bg-white pr-9 pl-3 text-[13px] text-zinc-700 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          </div>
        </div>

        {groups.map((g) => (
          <Section key={g.id} title={g.label} count={g.items.length}>
            {g.items.map((t) => (
              <TemplateCard
                key={t.id}
                logo={t.logo}
                name={t.name}
                description={t.description}
                selected={selected === t.id}
                onSelect={() => setSelected(t.id)}
              />
            ))}
          </Section>
        ))}

        {groups.length === 0 && (
          <div className="flex flex-col items-center rounded-lg border border-zinc-200 px-6 py-12 text-center">
            <SearchX className="h-6 w-6 text-zinc-400" />
            <p className="mt-3 text-[14px] font-medium text-zinc-800">No templates match “{query}”</p>
            <p className="mt-1 text-[13px] text-zinc-500">Try another name, or build your own below.</p>
          </div>
        )}

        <Section title="Build your own">
          <TemplateCard
            dashed
            logo={<Plus className="h-6 w-6" />}
            name="Custom template"
            description="Define your own rotation steps, commands and password rules."
            selected={selected === CUSTOM}
            onSelect={() => setSelected(CUSTOM)}
          />
        </Section>
      </div>

      {chosen && (
        <div className="sticky bottom-0 border-t border-zinc-200 bg-white/95 px-8 py-3 shadow-[0_-4px_12px_rgba(16,24,40,0.05)] backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-zinc-700">
              Selected: <span className="font-medium text-zinc-900">{chosen}</span>
            </span>
            <div className="flex gap-2">
              <button onClick={() => setSelected(null)} className="h-8 rounded-md px-3 text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
                Cancel
              </button>
              <button className="h-8 rounded-md bg-brand px-3.5 text-[13px] font-medium text-white hover:bg-[#3f63e8]">Continue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <AppShell>
      <AddPasswordTemplate />
    </AppShell>
  )
}
