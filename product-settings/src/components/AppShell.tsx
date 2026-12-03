import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  Bell,
  ChartColumn,
  ChevronDown,
  Fingerprint,
  Headset,
  LayoutDashboard,
  Palette,
  ScrollText,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Sun,
  User,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react'

const a = (f: string) => `${import.meta.env.BASE_URL}assets/${f}`

type NavItem = { label: string; icon: LucideIcon; badge?: string; children?: string[] }
type NavSection = { label?: string; items: NavItem[] }

// Grouped the way B2B admin consoles usually are: overview first, then access control,
// the user directory, insights and finally administration.
const sections: NavSection[] = [
  { items: [{ label: 'Dashboard', icon: LayoutDashboard, badge: '4' }] },
  {
    label: 'Access',
    items: [
      { label: 'Assets', icon: Server },
      { label: 'System Users', icon: UserCog },
      { label: 'Policy', icon: ScrollText, children: ['App Policy', 'Password Policy'] },
      { label: 'Authentication', icon: Fingerprint },
      { label: 'Setup 2FA', icon: ShieldCheck },
    ],
  },
  {
    label: 'Directory',
    items: [
      { label: 'Users', icon: User },
      { label: 'Groups', icon: Users },
    ],
  },
  { label: 'Insights', items: [{ label: 'Reports', icon: ChartColumn }] },
  {
    label: 'Administration',
    items: [
      { label: 'Customization', icon: Palette },
      { label: 'Settings', icon: Settings, children: ['Product Settings', 'License', 'Storage'] },
    ],
  },
]

const rowBase =
  'group flex h-[var(--nav-row)] w-full items-center gap-3 rounded-lg px-3 text-left text-[13.5px] transition-colors'
const iconProps = { size: 18, strokeWidth: 1.75, className: 'shrink-0' }

function SideNav() {
  const [openGroup, setOpenGroup] = useState<string | null>('Settings')
  const [active, setActive] = useState({ group: 'Settings', item: 'Product Settings' })

  return (
    <aside
      className="flex h-full w-[248px] shrink-0 flex-col border-r border-zinc-200 bg-white"
      style={
        {
          // Rows are 38px on tall screens and shrink (to 28px at most) so the whole nav fits
          // without scrolling on common laptop heights. 295px = header, footer, padding and
          // section labels; 13.7 ≈ 11 rows + 3 sub-rows at 0.9 of a row.
          '--nav-row': 'clamp(28px, calc((100dvh - 295px) / 13.7), 38px)',
          '--nav-sub': 'calc(var(--nav-row) * 0.9)',
        } as CSSProperties
      }
    >
      <div className="flex h-16 shrink-0 items-center border-b border-zinc-200 px-5">
        <img alt="miniOrange" src={a('logo.svg')} width={132} height={24} className="block h-auto w-[132px]" />
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {sections.map((section, i) => (
          <div key={section.label ?? i}>
            {section.label && (
              <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.06em] text-zinc-400 uppercase">
                {section.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                const inGroup = active.group === item.label

                if (!item.children) {
                  return (
                    <li key={item.label}>
                      <a href="#" className={`${rowBase} font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900`}>
                        <Icon {...iconProps} className="shrink-0 text-zinc-400 group-hover:text-zinc-600" />
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand/10 px-1.5 text-[11px] font-semibold text-brand">
                            {item.badge}
                          </span>
                        )}
                      </a>
                    </li>
                  )
                }

                const open = openGroup === item.label
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenGroup(open ? null : item.label)}
                      className={`${rowBase} ${
                        inGroup ? 'font-semibold text-zinc-900' : 'font-medium text-zinc-600 hover:text-zinc-900'
                      } hover:bg-zinc-100`}
                    >
                      <Icon
                        {...iconProps}
                        className={`shrink-0 ${inGroup ? 'text-brand' : 'text-zinc-400 group-hover:text-zinc-600'}`}
                      />
                      <span className="truncate">{item.label}</span>
                      <ChevronDown
                        size={16}
                        strokeWidth={2}
                        className={`ml-auto shrink-0 text-zinc-400 transition-transform ${open ? '' : '-rotate-90'}`}
                      />
                    </button>
                    {open && (
                      <ul className="mt-0.5 mb-1 ml-[21px] space-y-0.5 border-l border-zinc-200 pl-2.5">
                        {item.children.map((child) => {
                          const current = inGroup && active.item === child
                          return (
                            <li key={child} className="relative">
                              {current && (
                                <span className="absolute top-1/2 -left-[11px] h-4 w-0.5 -translate-y-1/2 rounded-full bg-brand" />
                              )}
                              <a
                                href="#"
                                aria-current={current ? 'page' : undefined}
                                onClick={(e) => {
                                  e.preventDefault()
                                  setActive({ group: item.label, item: child })
                                }}
                                className={`flex h-[var(--nav-sub)] items-center rounded-md px-2.5 text-[13px] transition-colors ${
                                  current
                                    ? 'bg-brand/[0.08] font-medium text-brand'
                                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
                                }`}
                              >
                                {child}
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-zinc-200 p-3">
        <button
          type="button"
          className="flex h-10 w-full items-center gap-3 rounded-lg border border-zinc-200 px-3 text-[13.5px] font-medium text-zinc-700 shadow-xs transition-colors hover:border-zinc-300 hover:bg-zinc-50"
        >
          <Headset {...iconProps} className="shrink-0 text-zinc-500" />
          Contact Us
        </button>
      </div>
    </aside>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-[#f5f6f8] text-zinc-800">
      <SideNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[64px] shrink-0 items-center gap-3 border-b border-[#e5e7eb] bg-white px-6">
          <div className="relative ml-auto w-full max-w-xs">
            <Search className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              placeholder="Search"
              className="h-9 w-full rounded-md border border-zinc-200 bg-white pr-9 pl-3 text-[13px] placeholder:text-zinc-400 focus:border-[#5177ff] focus:ring-2 focus:ring-[#5177ff]/15 focus:outline-none"
            />
          </div>
          <button className="h-9 shrink-0 whitespace-nowrap rounded-md bg-[#2d3748] px-4 text-[13px] font-medium text-white hover:bg-[#1f2633]">Switch to Audit Dashboard</button>
          <button className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 px-3 text-[13px] text-zinc-700 hover:bg-zinc-50">
            English <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>
          <button className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100" aria-label="Theme">
            <Sun className="h-[18px] w-[18px]" />
          </button>
          <button className="relative flex h-9 w-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100" aria-label="Notifications">
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#f58220] ring-2 ring-white" />
          </button>
          <div className="flex items-center gap-2 border-l border-zinc-200 pl-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5177ff]/10 text-[12px] font-semibold text-[#5177ff]">A</span>
            <span className="text-[13px] font-medium text-zinc-700">admin</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
