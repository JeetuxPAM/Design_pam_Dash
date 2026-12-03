import { useState, type CSSProperties, type ReactNode } from 'react'
import { Bell, ChevronDown, Search, Sun } from 'lucide-react'

const a = (f: string) => `${import.meta.env.BASE_URL}assets/${f}`

type NavItem = { label: string; icon: ReactNode; chevron?: boolean; badge?: string }

/** Icons are layered exactly as in the design: an empty 24dp frame plus the glyph group inset inside it. */
const layered = (base: string, glyph: string, inset: string, size = 24) => (
  <span className="relative block shrink-0 overflow-clip" style={{ width: size, height: size }}>
    <img alt="" className="absolute inset-0 block size-full max-w-none" src={a(base)} />
    <span className="absolute" style={{ inset }}>
      <img alt="" className="absolute inset-0 block size-full max-w-none" src={a(glyph)} />
    </span>
  </span>
)
const single = (src: string) => (
  <span className="relative block size-6 shrink-0">
    <img alt="" className="absolute inset-0 block size-full max-w-none" src={a(src)} />
  </span>
)

// Order and contents follow the "left nav bar" design. `children` makes an expandable group.
const navItems: (NavItem & { activeIcon?: ReactNode; children?: string[] })[] = [
  { label: 'Dashboard', icon: layered('1ddcb.svg', '3cd6c.svg', '12.5%'), badge: '4' },
  { label: 'Assets', icon: single('337d6.svg'), chevron: true },
  { label: 'System Users', icon: layered('3f01d.svg', 'cc920.svg', '8.33%'), chevron: true },
  { label: 'Setup 2FA', icon: <span className="block size-6 pl-px">{layered('79670.svg', 'c0205.svg', '0', 22)}</span>, chevron: true },
  {
    label: 'Policy',
    icon: single('4ff09.svg'),
    activeIcon: single('policy-active.svg'),
    chevron: true,
    children: ['App Policy', 'Password Policy'],
  },
  { label: 'Authentication', icon: layered('3f01d.svg', 'd04b1.svg', '12.5% 8.33%'), chevron: true },
  { label: 'Customization', icon: layered('9fd93.svg', '6c8f2.svg', '12.5%'), chevron: true },
  { label: 'Users', icon: single('6c678.svg'), chevron: true },
  { label: 'Groups', icon: single('1a63e.svg'), chevron: true },
  { label: 'Reports', icon: single('85575.svg'), chevron: true },
  // Not in the nav design; added so this page's own entry is in the nav, styled like Policy.
  {
    label: 'Settings',
    icon: single('settings.svg'),
    activeIcon: single('settings-active.svg'),
    chevron: true,
    children: ['Product Settings', 'License', 'Storage'],
  },
]

const label16 = "font-['Poppins_Medium:Regular'] text-[16px] leading-[normal] whitespace-nowrap"
const BLUE = '#5177ff'

// The design uses the same down chevron whether a group is open or closed.
function Chevron({ active }: { active?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 18 18"
      className="ml-auto block size-[18px] shrink-0"
      fill={active ? BLUE : '#717171'}
    >
      <path d="M9 11.531L4.5 7.031L5.306 6.225L9 9.937L12.694 6.243L13.5 7.05L9 11.531Z" />
    </svg>
  )
}

function SideNav() {
  const [openGroup, setOpenGroup] = useState<string | null>('Settings')
  const [activeSub, setActiveSub] = useState({ group: 'Settings', item: 'Product Settings' })

  return (
    <aside
      className="flex h-full w-[266px] shrink-0 flex-col border-r border-solid border-[#d9d9d9] bg-white"
      style={
        {
          // Design sizes (100px header, 52px rows, 42px sub-rows) on screens tall enough to show them;
          // on shorter screens everything shrinks together so the whole nav and Contact Us still fit.
          // 95px = Contact Us block; 13.5 ≈ 11 rows + 3 sub-rows at 42/52 of a row.
          '--nav-head': 'clamp(64px, 10.6dvh, 100px)',
          '--nav-row': 'clamp(36px, calc((100dvh - var(--nav-head) - 95px) / 13.5), 52px)',
          '--nav-sub': 'calc(var(--nav-row) * 0.8077)',
        } as CSSProperties
      }
    >
      <div className="flex h-[var(--nav-head)] shrink-0 items-center pl-9">
        <img alt="miniOrange" src={a('logo.svg')} width={150} height={27} className="block h-auto w-[150px]" />
      </div>

      <nav className="min-h-0 flex-1 overflow-x-clip overflow-y-auto">
        {navItems.map((item) => {
          const active = activeSub.group === item.label
          const open = openGroup === item.label

          if (!item.children) {
            return (
              <a
                key={item.label}
                href="#"
                className="relative flex h-[var(--nav-row)] w-[266px] items-center pr-5 pl-9 transition-colors hover:bg-[rgba(81,119,255,0.03)]"
              >
                {item.icon}
                <span className={`ml-[13px] text-[#717171] ${label16}`}>{item.label}</span>
                {item.badge && (
                  <span
                    className="mb-[12px] ml-[3px] flex size-[12px] items-center justify-center rounded-full bg-[rgba(81,119,255,0.2)] font-['Roboto:Medium'] text-[8px] leading-none font-medium"
                    style={{ color: BLUE }}
                  >
                    {item.badge}
                  </span>
                )}
                {item.chevron && <Chevron />}
              </a>
            )
          }

          return (
            <div key={item.label} className={active ? 'shadow-[inset_4px_0_0_#5177ff]' : ''}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenGroup(open ? null : item.label)}
                className={`flex h-[var(--nav-row)] w-[266px] items-center pr-5 pl-9 text-left transition-colors ${
                  active ? 'bg-[rgba(81,119,255,0.05)]' : 'hover:bg-[rgba(81,119,255,0.03)]'
                }`}
              >
                {active ? item.activeIcon ?? item.icon : item.icon}
                <span
                  className={`ml-[13px] text-[16px] leading-[normal] whitespace-nowrap ${
                    active ? "font-['Poppins_SemiBold:Regular'] text-[#5177ff]" : "font-['Poppins_Medium:Regular'] text-[#717171]"
                  }`}
                >
                  {item.label}
                </span>
                <Chevron active={active} />
              </button>
              {open &&
                item.children.map((child) => {
                  const current = active && activeSub.item === child
                  return (
                    <a
                      key={child}
                      href="#"
                      aria-current={current ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault()
                        setActiveSub({ group: item.label, item: child })
                      }}
                      className="group flex h-[var(--nav-sub)] items-center pl-[46px]"
                    >
                      <span className={`size-1 shrink-0 rounded-full ${current ? 'bg-[#5177ff]' : 'bg-[#cbcbcb]'}`} />
                      <span
                        className={`ml-[23px] font-['Poppins_Medium:Regular'] text-[14px] leading-[normal] whitespace-nowrap ${
                          current ? 'text-[#5177ff]' : 'text-[#717171] group-hover:text-[#2d3748]'
                        }`}
                      >
                        {child}
                      </span>
                    </a>
                  )
                })}
            </div>
          )
        })}
      </nav>

      <div className="shrink-0 px-[18px] pt-[18px] pb-[27px]">
        <button className="relative h-[50px] w-[231px] overflow-hidden rounded-[6px] bg-[#2d3748]">
          <div
            className="pointer-events-none absolute top-[-4.784px] left-[45.03px] h-[109.722px] w-[376.7px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-45.034px_4.784px] mask-size-[231px_50px]"
            style={{ maskImage: `url("${a('32d1c.svg')}")` }}
          >
            <img alt="" className="absolute inset-0 block size-full max-w-none" src={a('78fc8.svg')} />
          </div>
          <span className="relative font-['Poppins_SemiBold:Regular'] text-[16px] leading-[normal] text-white">Contact Us</span>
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
