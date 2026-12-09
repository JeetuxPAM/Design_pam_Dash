import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  CircleUser,
  Cog,
  FileBadge,
  Grid2x2Plus,
  KeyRound,
  LayoutDashboard,
  LogIn,
  Router,
  Search,
  Server,
  Settings,
  ShieldHalf,
  ShieldUser,
  Sun,
  Ticket,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'

const a = (f: string) => `${import.meta.env.BASE_URL}assets/${f}`

// Items with `menu` show a chevron; `children` are the sub-pages that open under them.
type NavItem = { label: string; icon: LucideIcon; menu?: boolean; children?: string[] }

const items: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'System Users', icon: CircleUser, menu: true, children: ['System Users', 'System User Groups', 'Password Templates'] },
  { label: 'Certificate Manager', icon: FileBadge, menu: true },
  { label: 'Resources', icon: Server, menu: true },
  { label: 'Automations', icon: Cog, menu: true },
  { label: 'Policy', icon: ShieldUser, menu: true, children: ['App Policy', 'Password Policy'] },
  { label: 'Endpoint Security', icon: ShieldHalf },
  { label: 'Authentication', icon: LogIn, menu: true },
  { label: 'Discovery', icon: Router, menu: true },
  { label: 'Two-Factor Authentication', icon: KeyRound, menu: true },
  { label: 'Customization', icon: Grid2x2Plus, menu: true },
  { label: 'Users', icon: User, menu: true },
  { label: 'Groups', icon: Users, menu: true },
  { label: 'All Tickets', icon: Ticket },
  { label: 'Settings', icon: Settings, menu: true, children: ['Product Settings', 'License', 'Storage'] },
]

const activeRow = 'bg-brand/[0.07] text-brand before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-brand'
const idleRow = 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'

function SideNav() {
  const [openGroup, setOpenGroup] = useState<string | null>('System Users')
  const [active, setActive] = useState({ group: 'System Users', item: 'Password Templates' })
  const navRef = useRef<HTMLElement>(null)

  // The list scrolls on shorter screens; keep the current page in view on load.
  useEffect(() => {
    navRef.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest" })
  }, [])

  return (
    <aside className="flex h-full w-[288px] shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-16 shrink-0 items-center border-b border-zinc-200 px-6">
        <img alt="miniOrange" src={a('logo.svg')} width={132} height={24} className="block h-auto w-[132px]" />
      </div>

      <nav ref={navRef} aria-label="Main" className="min-h-0 flex-1 overflow-y-auto py-2">
        <ul>
          {items.map((item) => {
            const Icon = item.icon
            const open = openGroup === item.label
            const isActive = active.group === item.label && !item.children
            const inGroup = active.group === item.label

            return (
              <li key={item.label}>
                <button
                  type="button"
                  aria-expanded={item.children ? open : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    if (item.children) setOpenGroup(open ? null : item.label)
                    else if (!item.menu) setActive({ group: item.label, item: '' })
                  }}
                  className={`relative flex min-h-[52px] w-full items-center gap-3.5 py-2 pr-4 pl-5 text-left text-[14.5px] font-semibold transition-colors ${
                    isActive ? activeRow : inGroup ? 'text-zinc-900 hover:bg-zinc-50' : idleRow
                  }`}
                >
                  <Icon size={22} strokeWidth={1.5} className={`shrink-0 ${isActive || inGroup ? 'text-brand' : 'text-zinc-600'}`} />
                  <span className="min-w-0 flex-1 leading-snug">{item.label}</span>
                  {item.menu && (
                    <ChevronRight
                      size={18}
                      strokeWidth={2.25}
                      className={`shrink-0 text-zinc-500 transition-transform ${item.children && open ? 'rotate-90' : ''}`}
                    />
                  )}
                </button>

                {item.children && open && (
                  <ul className="pb-1">
                    {item.children.map((child) => {
                      const current = inGroup && active.item === child
                      return (
                        <li key={child}>
                          <a
                            href="#"
                            aria-current={current ? 'page' : undefined}
                            onClick={(e) => {
                              e.preventDefault()
                              setActive({ group: item.label, item: child })
                            }}
                            className={`relative flex h-10 items-center pr-4 pl-[56px] text-[13.5px] font-medium transition-colors ${
                              current ? activeRow : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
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
      </nav>

      <div className="shrink-0 border-t border-zinc-200 p-3">
        <button
          type="button"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#2d3748] text-[16px] font-medium text-white transition-colors hover:bg-[#1f2633]"
        >
          Contact Us
        </button>
      </div>
    </aside>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-white text-zinc-800">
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
