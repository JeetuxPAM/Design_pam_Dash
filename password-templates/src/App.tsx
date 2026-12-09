import { useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  SearchX,
  Trash2,
} from 'lucide-react'
import AppShell from './components/AppShell'
import PageHeader from './components/PageHeader'
import TemplateFormPage, { authLabels, type TemplateForm } from './TemplateForm'

type Tag = 'Cloud' | 'Network'
type Brand = 'entra' | 'aws' | 'forti'

// Simple brand-coloured marks so each template is recognisable at a glance.
function Logo({ brand }: { brand: Brand }) {
  const s = 'h-7 w-7'
  if (brand === 'entra')
    return (
      <svg viewBox="0 0 32 32" className={s} aria-hidden>
        <path d="M16 3 4 23l12 6V3Z" fill="#1490df" />
        <path d="M16 3v26l12-6L16 3Z" fill="#0f6cbd" />
      </svg>
    )
  if (brand === 'aws')
    return (
      <span className="flex flex-col items-center leading-none" aria-hidden>
        <span className={`text-[15px] font-semibold tracking-tight text-[#232f3e]`}>aws</span>
        <svg viewBox="0 0 28 6" className="-mt-0.5 h-1.5 w-6">
          <path d="M1 1.5c7 4 17 4 25 0" fill="none" stroke="#ff9900" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    )
  return (
    <svg viewBox="0 0 28 28" className={s} aria-hidden>
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) =>
          r === 1 && c === 1 ? null : <rect key={`${r}${c}`} x={c * 9.5} y={r * 9.5} width="8.5" height="8.5" rx="1.5" fill="#da291c" />,
        ),
      )}
    </svg>
  )
}

// ---------- Data ----------

type Preset = { id: string; name: string; description: string; brand: Brand; tags: Tag[] }

const presets: Preset[] = [
  {
    id: 'entra',
    name: 'Microsoft Entra ID',
    description: "Resets a user's password in Microsoft Entra ID through the Graph API.",
    brand: 'entra',
    tags: ['Cloud'],
  },
  {
    id: 'aws-iam',
    name: 'AWS IAM (Console)',
    description: "Rotates an IAM user's console password and signs out active sessions.",
    brand: 'aws',
    tags: ['Cloud'],
  },
  {
    id: 'fortigate',
    name: 'FortiGate firewall',
    description: 'Changes an administrator password on a FortiGate appliance over SSH.',
    brand: 'forti',
    tags: ['Network'],
  },
]

type Row = { id: string; name: string; target: string; auth: string; policy: string }

const initialRows: Row[] = [
  { id: '1', name: 'AWS IAM (console password)', target: 'https://iam.amazonaws.com', auth: 'AWS Signature V4', policy: 'Default – system user' },
  { id: '2', name: 'FortiGate firewall (SSH)', target: 'ssh://10.201.205.22', auth: 'SSH password', policy: 'Default – system user' },
  { id: '3', name: 'Microsoft Entra ID (users)', target: 'https://graph.microsoft.com/v1.0', auth: 'OAuth 2.0 client credentials', policy: 'Default – system user' },
  { id: '4', name: 'Microsoft Entra ID (admins)', target: 'https://graph.microsoft.com/v1.0', auth: 'OAuth 2.0 client credentials', policy: 'Default – system user' },
]

// ---------- Shared bits ----------

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search templates"
        aria-label="Search templates"
        className="h-9 w-full rounded-md border border-zinc-200 bg-white pr-3 pl-9 text-[13px] placeholder:text-zinc-400 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none"
      />
    </div>
  )
}

const tagTone: Record<Tag, string> = {
  Cloud: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  Network: 'bg-rose-50 text-rose-700 ring-rose-600/15',
}

function TagChip({ tag }: { tag: Tag }) {
  return <span className={`inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium ring-1 ring-inset ${tagTone[tag]}`}>{tag}</span>
}

// ---------- List ----------

function TestButton() {
  const [state, setState] = useState<'idle' | 'running' | 'ok'>('idle')
  const run = () => {
    setState('running')
    setTimeout(() => setState('ok'), 900)
    setTimeout(() => setState('idle'), 3000)
  }
  return (
    <button
      type="button"
      onClick={run}
      disabled={state === 'running'}
      className={`inline-flex h-7 w-[72px] items-center justify-center gap-1 rounded-md border text-[12px] font-medium transition-colors ${
        state === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-zinc-200 text-zinc-700 hover:border-brand/40 hover:text-brand'
      }`}
    >
      {state === 'running' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {state === 'ok' && <Check className="h-3.5 w-3.5" />}
      {state === 'idle' ? 'Test' : state === 'ok' ? 'Passed' : ''}
    </button>
  )
}

function TemplateList({ rows, onDelete, onAdd }: { rows: Row[]; onDelete: (id: string) => void; onAdd: () => void }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = rows.filter((r) => !q || `${r.name} ${r.target} ${r.auth}`.toLowerCase().includes(q))

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        top={
          <div className="text-[12px] text-zinc-500">
            System Users <span className="mx-1.5 text-zinc-300">/</span> <span className="text-zinc-800">Password Templates</span>
          </div>
        }
        title="Password Templates"
        subtitle="Reusable rules for how system user passwords are rotated."
        action={
          <button onClick={onAdd} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-brand px-4 text-[13px] font-medium text-white hover:bg-[#3f63e8]">
            <Plus className="h-4 w-4" /> Add Password Template
          </button>
        }
      />

      <div className="flex-1 space-y-4 px-8 py-8">
        <SearchBox value={query} onChange={setQuery} />

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <table className="w-full table-fixed text-left">
            <thead>
              <tr className="border-b border-zinc-200 text-[12px] font-medium text-zinc-500">
                <th className="w-[30%] px-5 py-3 font-medium">Name</th>
                <th className="w-[24%] px-4 py-3 font-medium">Target</th>
                <th className="w-[20%] px-4 py-3 font-medium">Auth method</th>
                <th className="w-[10%] px-4 py-3 font-medium">Secret</th>
                <th className="w-[16%] px-5 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-[13px]">
              {shown.map((r) => (
                <tr key={r.id} className="group hover:bg-zinc-50/70">
                  <td className="px-5 py-3.5">
                    <div className="truncate font-medium text-zinc-900">{r.name}</div>
                    <div className="truncate text-[12px] text-zinc-500">{r.policy}</div>
                  </td>
                  <td className="truncate px-4 py-3.5 text-zinc-600" title={r.target}>
                    {r.target}
                  </td>
                  <td className="truncate px-4 py-3.5 text-zinc-600" title={r.auth}>
                    {r.auth}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Stored
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <TestButton />
                      <button aria-label={`Edit ${r.name}`} className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        aria-label={`Delete ${r.name}`}
                        onClick={() => onDelete(r.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <p className="text-[14px] font-medium text-zinc-800">{rows.length === 0 ? 'No password templates yet' : `No templates match “${query}”`}</p>
                    <p className="mt-1 text-[13px] text-zinc-500">
                      {rows.length === 0 ? 'Add one to start rotating system user passwords.' : 'Try another name or target.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-2.5 text-[12px] text-zinc-500">
            <span className="flex items-center gap-1.5">
              Rows per page
              <span className="inline-flex items-center gap-0.5 font-medium text-zinc-700">
                10 <ChevronDown className="h-3 w-3" />
              </span>
            </span>
            <span className="flex items-center gap-3">
              {shown.length ? `1–${shown.length}` : 0} of {shown.length}
              <span className="flex">
                <button disabled aria-label="Previous page" className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-300">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button disabled aria-label="Next page" className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-300">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- Add ----------

// One click opens the template page: no select-then-continue step.
function TemplateCard({
  onOpen,
  icon,
  name,
  description,
  tags,
  dashed,
}: {
  onOpen: () => void
  icon: ReactNode
  name: string
  description: string
  tags?: Tag[]
  dashed?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group relative flex h-full flex-col items-start gap-4 rounded-lg border bg-white p-5 text-left transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-[0_2px_8px_rgba(16,24,40,0.06)] ${
        dashed ? 'border-dashed border-zinc-300' : 'border-zinc-200'
      }`}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-lg border ${
          dashed ? 'border-brand/20 bg-brand/[0.06] text-brand' : 'border-zinc-100 bg-zinc-50'
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] leading-5 font-medium text-zinc-900">{name}</span>
        <span className="mt-1 line-clamp-2 block text-[13px] leading-5 text-zinc-500">{description}</span>
      </span>
      {tags && (
        <span className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <TagChip key={t} tag={t} />
          ))}
        </span>
      )}
      <ArrowRight className="absolute top-5 right-5 h-4 w-4 text-zinc-300 transition-colors group-hover:text-brand" />
    </button>
  )
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-[16px] leading-6 font-semibold tracking-tight text-zinc-900">{title}</h2>
        <p className="text-[13px] text-zinc-500">{description}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">{children}</div>
    </section>
  )
}

function AddTemplate({ onBack, onOpen }: { onBack: () => void; onOpen: (presetId: string | null) => void }) {
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<'all' | Tag>('all')

  // One search and tag filter for the whole page.
  const q = query.trim().toLowerCase()
  const matches = (text: string) => !q || text.toLowerCase().includes(q)
  const shown = useMemo(() => presets.filter((p) => (tag === 'all' || p.tags.includes(tag)) && matches(`${p.name} ${p.description} ${p.tags.join(' ')}`)), [q, tag])
  // The custom template has no tags, so a tag filter hides it.
  const customName = 'Custom template'
  const customDescription = 'Set your own target, auth method, change call and password policy.'
  const showCustom = tag === 'all' && matches(`${customName} ${customDescription} build your own`)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        top={
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 hover:text-brand">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Password Templates
          </button>
        }
        title="Add Password Template"
        subtitle="Build your own template or start from a pre-configured one."
      />

      <div className="flex-1 space-y-8 px-8 py-8">
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox value={query} onChange={setQuery} />
          <div className="relative">
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value as 'all' | Tag)}
              aria-label="Filter by tag"
              className="h-9 appearance-none rounded-md border border-zinc-200 bg-white pr-9 pl-3 text-[13px] text-zinc-700 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none"
            >
              <option value="all">All tags</option>
              <option value="Cloud">Cloud</option>
              <option value="Network">Network</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          </div>
          {(q || tag !== 'all') && (
            <button type="button" onClick={() => (setQuery(''), setTag('all'))} className="text-[13px] font-medium text-zinc-500 hover:text-brand">
              Clear filters
            </button>
          )}
        </div>

        {showCustom && (
          <Section title="Build your own" description="Define the steps yourself for any other system.">
            <TemplateCard dashed icon={<Plus className="h-6 w-6" />} name={customName} description={customDescription} onOpen={() => onOpen(null)} />
          </Section>
        )}

        {shown.length > 0 && (
          <Section title="Pre-configured" description="Ready-made rotation steps for common systems.">
            {shown.map((p) => (
              <TemplateCard key={p.id} icon={<Logo brand={p.brand} />} name={p.name} description={p.description} tags={p.tags} onOpen={() => onOpen(p.id)} />
            ))}
          </Section>
        )}

        {!showCustom && shown.length === 0 && (
          <div className="flex flex-col items-center rounded-lg border border-zinc-200 px-6 py-12 text-center">
            <SearchX className="h-6 w-6 text-zinc-400" />
            <p className="mt-3 text-[14px] font-medium text-zinc-800">No templates match</p>
            <p className="mt-1 text-[13px] text-zinc-500">Try another name or tag, or clear the filters to build your own.</p>
          </div>
        )}
      </div>
    </div>
  )
}

type View = { name: 'list' } | { name: 'add' } | { name: 'form'; presetId: string | null }

export default function App() {
  const [view, setView] = useState<View>({ name: 'list' })
  const [rows, setRows] = useState(initialRows)

  const save = (f: TemplateForm) => {
    setRows((r) => [...r, { id: String(Date.now()), name: f.name.trim(), target: f.baseUrl.trim(), auth: authLabels[f.auth], policy: f.policy }])
    setView({ name: 'list' })
  }

  return (
    <AppShell>
      {view.name === 'list' && (
        <TemplateList rows={rows} onDelete={(id) => setRows((r) => r.filter((x) => x.id !== id))} onAdd={() => setView({ name: 'add' })} />
      )}
      {view.name === 'add' && <AddTemplate onBack={() => setView({ name: 'list' })} onOpen={(presetId) => setView({ name: 'form', presetId })} />}
      {view.name === 'form' && <TemplateFormPage key={view.presetId ?? 'custom'} presetId={view.presetId} onBack={() => setView({ name: 'add' })} onSave={save} />}
    </AppShell>
  )
}
