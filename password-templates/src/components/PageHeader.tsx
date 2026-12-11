import type { ReactNode } from 'react'
import { KeyRound } from 'lucide-react'

export default function PageHeader({ top, title, subtitle, action }: { top: ReactNode; title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="border-b border-zinc-200 bg-white px-8 pt-6 pb-6">
      {top}
      <div className="mt-3 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10">
            <KeyRound className="h-5 w-5 text-brand" />
          </span>
          <div>
            <h1 className="text-[24px] leading-8 font-semibold tracking-tight text-zinc-900">{title}</h1>
            <p className="text-[13.5px] text-zinc-500">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
    </div>
  )
}
