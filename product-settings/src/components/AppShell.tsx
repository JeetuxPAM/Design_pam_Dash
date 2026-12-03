import type { ReactNode } from 'react'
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

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: layered('1ddcb.svg', '3cd6c.svg', '12.5%'), badge: '4' },
  { label: 'Assets', icon: single('337d6.svg'), chevron: true },
  { label: 'System Users', icon: layered('3f01d.svg', 'cc920.svg', '8.33%'), chevron: true },
  { label: 'Setup 2FA', icon: <span className="block size-6 pl-px">{layered('79670.svg', 'c0205.svg', '0', 22)}</span>, chevron: true },
  { label: 'Policy', icon: single('4ff09.svg'), chevron: true },
  { label: 'Authentication', icon: layered('3f01d.svg', 'd04b1.svg', '12.5% 8.33%'), chevron: true },
  { label: 'Customization', icon: layered('9fd93.svg', '6c8f2.svg', '12.5%'), chevron: true },
  { label: 'Users', icon: single('6c678.svg'), chevron: true },
  { label: 'Capabilities', icon: single('b1b01.svg'), chevron: true },
  { label: 'Groups', icon: single('1a63e.svg'), chevron: true },
  { label: 'Reports', icon: single('85575.svg'), chevron: true },
  { label: 'License', icon: single('96ce8.svg'), chevron: true },
]

const label16 = "font-['Poppins_Medium:Regular'] text-[16px] leading-[normal] whitespace-nowrap"

function NavRow({ item }: { item: NavItem }) {
  return (
    <a href="#" className="relative flex h-[52px] w-[266px] items-center pr-5 pl-9 transition-colors hover:bg-[rgba(81,119,255,0.03)]">
      {item.icon}
      <span className={`ml-[13px] text-[#717171] ${label16}`}>{item.label}</span>
      {item.badge && (
        <span className="relative mb-[6px] ml-[9px] flex size-[12px] items-center justify-center self-center">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={a('46237.svg')} />
          <span className="relative font-['Roboto:Medium'] text-[8px] leading-[10px] font-medium text-[#717171]" style={{ fontVariationSettings: '"wdth" 100' }}>
            {item.badge}
          </span>
        </span>
      )}
      {item.chevron && <img alt="" className="ml-auto block size-[18px] max-w-none" src={a('58cee.svg')} />}
    </a>
  )
}

/** Vertical connector made from a horizontal line asset rotated -90deg, as in the design. */
function VLine({ src, top, h }: { src: string; top: number; h: number }) {
  return (
    <div className="absolute left-[45px] flex w-0 items-center justify-center" style={{ top, height: h }}>
      <div className="flex-none -rotate-90">
        <div className="relative h-0" style={{ width: h }}>
          <div className="absolute inset-[-1px_0_0_0]">
            <img alt="" className="block size-full max-w-none" src={a(src)} />
          </div>
        </div>
      </div>
    </div>
  )
}
function HLine({ src, top, left }: { src: string; top: number; left: number }) {
  return (
    <div className="absolute h-0 w-[12px]" style={{ top, left }}>
      <div className="absolute inset-[-1px_0_0_0]">
        <img alt="" className="block size-full max-w-none" src={a(src)} />
      </div>
    </div>
  )
}

function SideNav() {
  const sub = [
    { label: 'Product Settings', active: true },
    { label: 'License' },
    { label: 'Storage' },
  ]
  return (
    <aside className="flex h-full w-[266px] shrink-0 flex-col border-r border-solid border-[#d9d9d9] bg-white">
      <div className="h-[100px] shrink-0 pt-[42px] pl-[41px]" />

      <nav className="min-h-0 flex-1 overflow-x-clip overflow-y-auto">
        {navItems.map((item) => (
          <NavRow key={item.label} item={item} />
        ))}

        <div className="border-l-4 border-solid border-[#5177ff]">
          <a href="#" className="flex h-[52px] items-center bg-[rgba(81,119,255,0.05)] pr-5 pl-[32.5px]">
            {single('44f0e.svg')}
            <span className={`ml-[16.5px] text-[#5177ff] font-['Poppins_SemiBold:Regular'] text-[16px] leading-[normal] whitespace-nowrap`}>Settings</span>
            <img alt="" className="ml-auto block size-[18px] max-w-none" src={a('55c58.svg')} />
          </a>
          <div className="relative h-[126px]">
            <VLine src="bcf7c.svg" top={0} h={30} />
            <VLine src="564e3.svg" top={20} h={37} />
            <VLine src="eb77d.svg" top={42} h={45.002} />
            <VLine src="3ab0d.svg" top={87} h={21} />
            <HLine src="dd726.svg" top={20.82} left={41} />
            <HLine src="0671f.svg" top={62.51} left={45} />
            <HLine src="0671f.svg" top={108.51} left={44} />
            {sub.map((s) => (
              <a key={s.label} href="#" className="flex h-[42px] items-center pl-[73px]">
                <span
                  className={`font-['Poppins_Medium:Regular'] text-[14px] leading-[normal] whitespace-nowrap ${s.active ? 'text-[#5177ff]' : 'text-[#717171] hover:text-[#2d3748]'}`}
                >
                  {s.label}
                </span>
              </a>
            ))}
          </div>
        </div>
      </nav>

      <div className="shrink-0 px-[18px] py-[18px]">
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
