import { useState, type ReactNode } from 'react'
import { AppWindow, Database, Eye, Globe, KeyRound, Monitor, Network, Radio, Server, SquareTerminal, Timer, UserPlus, UserX } from 'lucide-react'
import { useSettings, type Settings } from '../settings/store'
import { Badge, Callout, LockedBadge, NumberInput, Select, SettingCard, SettingRow, TextInput, Toggle } from '../components/ui'

type Section = 'resources' | 'thick' | 'ssh' | 'localaccounts' | 'enduser'

const sections: { id: Section; label: string; hint: string; keys: (keyof Settings)[] }[] = [
  {
    id: 'resources',
    label: 'Resources',
    hint: 'Access lifecycle & credentials',
    keys: ['expiryAction', 'requireReason', 'autoGrant', 'expiryNotify', 'expiryNotifyDays'],
  },
  {
    id: 'thick',
    label: 'Remote Apps',
    hint: 'SSH, RDP, database & web connections',
    keys: [
      'tcSshEnabled', 'tcSshIp', 'tcSshPort',
      'tcRdpEnabled', 'tcRdpIp', 'tcRdpPort',
      'tcDbSharedEnabled', 'tcDbSharedIp', 'tcDbPortFrom', 'tcDbPortTo',
      'tcPgEnabled', 'tcPgIp', 'tcPgPort', 'tcPgCertValidity',
      'tcWebAgent', 'tcRdsFlow', 'tcWebProxyEnabled', 'tcWebProxyIp', 'tcWebProxyPort',
      'dbGui',
    ],
  },
  {
    id: 'ssh',
    label: 'SSH Tunnelling',
    hint: 'Reach private resources via a jump host',
    keys: ['sshTunnelEnabled'],
  },
  {
    id: 'localaccounts',
    label: 'Temporary Local Accounts',
    hint: 'Onboarding & offboarding on servers and databases',
    keys: ['createLocalAccount', 'deleteLocalAccount'],
  },
  {
    id: 'enduser',
    label: 'End User Portal',
    hint: 'What end users see in My Resources',
    keys: ['showDetails', 'liveStreamNotify'],
  },
]

export default function ResourceSettingsTab() {
  const [section, setSection] = useState<Section>('resources')
  const { changed } = useSettings()

  return (
    <div className="grid grid-cols-[220px_minmax(0,1fr)] gap-8">
      <nav className="sticky top-0 self-start">
        <div className="mb-2 px-3 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">Configure</div>
        <ul className="space-y-0.5">
          {sections.map((s) => {
            const active = s.id === section
            const count = s.keys.filter((k) => changed.includes(k)).length
            return (
              <li key={s.id}>
                <button
                  onClick={() => setSection(s.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-brand/[0.07] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-brand'
                      : 'hover:bg-zinc-50'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] font-medium ${active ? 'text-brand' : 'text-zinc-700'}`}>{s.label}</span>
                    <span className="block text-[12px] text-zinc-500">{s.hint}</span>
                  </span>
                  {count > 0 && <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400" title={`${count} unsaved`} />}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="min-w-0">
        {section === 'resources' && <ResourcesSection />}
        {section === 'thick' && <ThickClientSection />}
        {section === 'enduser' && <EndUserSection />}
        {section === 'ssh' && <SshProxySection />}
        {section === 'localaccounts' && <LocalAccountsSection />}
      </div>
    </div>
  )
}

function ResourcesSection() {
  const { values: v, set, changed } = useSettings()
  const c = (k: keyof Settings) => changed.includes(k)
  return (
    <div className="space-y-6">
      <SettingCard title="Access lifecycle" description="What happens as resource access approaches and passes its expiry." icon={<Timer className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Resource access expiry action"
          description="Action taken on a resource once a user's access to it expires."
          info="Applies to all time-bound grants, including approved access requests and scheduled access."
          changed={c('expiryAction')}
          control={
            <Select
              value={v.expiryAction}
              onChange={(x) => set('expiryAction', x)}
              options={['Show to End User', 'Hide from End User', 'Revoke and notify owner']}
            />
          }
        />
        <SettingRow
          title="Resource expiry notification"
          description="Notify end users before their access to a resource expires."
          info="Notifications are delivered through the channels configured under Notifications."
          changed={c('expiryNotify') || c('expiryNotifyDays')}
          control={<Toggle checked={v.expiryNotify} onChange={(x) => set('expiryNotify', x)} label="Resource expiry notification" />}
        >
          {v.expiryNotify && (
            <div className="flex items-center gap-3 text-[13px] text-zinc-600">
              Send reminder
              <NumberInput value={v.expiryNotifyDays} onChange={(x) => set('expiryNotifyDays', x)} min={1} suffix="days" className="w-28" />
              before expiry
            </div>
          )}
        </SettingRow>
        <SettingRow
          title="Auto-grant access by local-account match"
          description="Automatically grant access when a user's identity matches an existing local account on the resource."
          info="Matching is performed on username. Granted access still respects session policies and recording."
          changed={c('autoGrant')}
          control={<Toggle checked={v.autoGrant} onChange={(x) => set('autoGrant', x)} label="Auto-grant access" />}
        />
      </SettingCard>

      <SettingCard title="Credential security" description="Safeguards around revealing stored credentials." icon={<KeyRound className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Require reason to view password"
          description="Ask users for a justification before revealing a password. The reason is recorded in the audit log."
          changed={c('requireReason')}
          control={<Toggle checked={v.requireReason} onChange={(x) => set('requireReason', x)} label="Require reason to view password" />}
        />
      </SettingCard>
    </div>
  )
}

function EndUserSection() {
  const { values: v, set, changed } = useSettings()
  const c = (k: keyof Settings) => changed.includes(k)
  return (
    <div className="space-y-6">
      <SettingCard title="Resource details visibility" description="What end users can open from My Resources." icon={<Eye className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Show resource details to end users"
          description="Allow end users to open the details of a resource from My Resources."
          changed={c('showDetails')}
          control={<Toggle checked={v.showDetails} onChange={(x) => set('showDetails', x)} label="Show resource details" />}
        />
      </SettingCard>

      <SettingCard title="Live session notification" description="What end users are told while their session is being watched." icon={<Radio className="h-3.5 w-3.5" />}>
        <SettingRow
          title="End user live stream notification"
          description="Notify end users when an administrator starts watching their live session."
          info="Displays an in-session banner to the user while their session is being streamed."
          changed={c('liveStreamNotify')}
          control={<Toggle checked={v.liveStreamNotify} onChange={(x) => set('liveStreamNotify', x)} label="Live stream notification" />}
        />
      </SettingCard>
    </div>
  )
}


function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[12px] font-medium text-zinc-500">{label}</span>
      {children}
    </label>
  )
}

/** Connection fields shown under a proxy toggle, only while the proxy is on. */
function ProxyFields({ enabled, cols = 'grid-cols-[minmax(0,2fr)_minmax(0,1fr)]', children }: { enabled: boolean; cols?: string; children: ReactNode }) {
  if (!enabled) return null
  return (
    <div className={`grid max-w-2xl gap-4 ${cols}`}>
      {children}
    </div>
  )
}

function ThickClientSection() {
  const { values: v, set, changed } = useSettings()
  const c = (...k: (keyof Settings)[]) => k.some((x) => changed.includes(x))
  const num = (x: string) => Math.max(0, Number(x) || 0)

  return (
    <div className="space-y-6">
      <SettingCard title="SSH native client" description="Let users connect with their own SSH client, such as OpenSSH or PuTTY, through the PAM proxy." icon={<SquareTerminal className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Allow SSH native client"
          changed={c('tcSshEnabled', 'tcSshIp', 'tcSshPort')}
          control={<Toggle checked={v.tcSshEnabled} onChange={(x) => set('tcSshEnabled', x)} label="Allow SSH native client" />}
        >
          <ProxyFields enabled={v.tcSshEnabled}>
            <Field label="Proxy IP">
              <TextInput value={v.tcSshIp} onChange={(x) => set('tcSshIp', x)} className="w-full" mono />
            </Field>
            <Field label="Port">
              <TextInput type="number" value={v.tcSshPort} onChange={(x) => set('tcSshPort', num(x))} className="w-full" />
            </Field>
          </ProxyFields>
        </SettingRow>
      </SettingCard>

      <SettingCard title="RDP proxy" description="Route remote desktop and RemoteApp sessions through the PAM proxy." icon={<Monitor className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Route RDP sessions through the proxy"
          changed={c('tcRdpEnabled', 'tcRdpIp', 'tcRdpPort')}
          control={<Toggle checked={v.tcRdpEnabled} onChange={(x) => set('tcRdpEnabled', x)} label="Route RDP sessions through the proxy" />}
        >
          <ProxyFields enabled={v.tcRdpEnabled}>
            <Field label="Proxy IP">
              <TextInput value={v.tcRdpIp} onChange={(x) => set('tcRdpIp', x)} className="w-full" mono />
            </Field>
            <Field label="Port">
              <TextInput type="number" value={v.tcRdpPort} onChange={(x) => set('tcRdpPort', num(x))} className="w-full" />
            </Field>
          </ProxyFields>
        </SettingRow>
      </SettingCard>

      <SettingCard title="Database proxy" description="Proxy database clients such as DBeaver, psql or SSMS." icon={<Database className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Shared proxy"
          description="A shared listener that allocates a port per session from the range below."
          badge={<Badge tone="blue">Login shown</Badge>}
          changed={c('tcDbSharedEnabled', 'tcDbSharedIp', 'tcDbPortFrom', 'tcDbPortTo')}
          control={<Toggle checked={v.tcDbSharedEnabled} onChange={(x) => set('tcDbSharedEnabled', x)} label="Shared proxy" />}
        >
          <ProxyFields enabled={v.tcDbSharedEnabled} cols="grid-cols-3">
            <Field label="Proxy IP">
              <TextInput value={v.tcDbSharedIp} onChange={(x) => set('tcDbSharedIp', x)} className="w-full" mono />
            </Field>
            <Field label="Port range from">
              <TextInput type="number" value={v.tcDbPortFrom} onChange={(x) => set('tcDbPortFrom', num(x))} className="w-full" />
            </Field>
            <Field label="Port range to">
              <TextInput type="number" value={v.tcDbPortTo} onChange={(x) => set('tcDbPortTo', num(x))} className="w-full" />
            </Field>
          </ProxyFields>
          {v.tcDbSharedEnabled && v.tcDbPortTo <= v.tcDbPortFrom && (
            <p className="mt-2 text-[12px] text-red-600">"Port range to" must be greater than "Port range from".</p>
          )}
        </SettingRow>
        <SettingRow
          title="Postgres mTLS proxy"
          description="Clients authenticate with short-lived certificates issued by PAM."
          badge={<Badge tone="blue">mTLS based authentication</Badge>}
          changed={c('tcPgEnabled', 'tcPgIp', 'tcPgPort', 'tcPgCertValidity')}
          control={<Toggle checked={v.tcPgEnabled} onChange={(x) => set('tcPgEnabled', x)} label="Postgres mTLS proxy" />}
        >
          <ProxyFields enabled={v.tcPgEnabled} cols="grid-cols-3">
            <Field label="Proxy IP">
              <TextInput value={v.tcPgIp} onChange={(x) => set('tcPgIp', x)} className="w-full" mono />
            </Field>
            <Field label="Port">
              <TextInput type="number" value={v.tcPgPort} onChange={(x) => set('tcPgPort', num(x))} className="w-full" />
            </Field>
            <Field label="Certificate validity">
              <TextInput type="number" value={v.tcPgCertValidity} onChange={(x) => set('tcPgCertValidity', num(x))} className="w-full" suffix="min" />
            </Field>
          </ProxyFields>
        </SettingRow>
      </SettingCard>

      <SettingCard title="Database access options" description="How users connect to database resources." icon={<Database className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Terminal access"
          description="Command-line access to databases through the PAM gateway."
          badge={<LockedBadge />}
          control={<Toggle checked disabled label="Terminal access" />}
        />
        <SettingRow
          title="GUI access"
          description="Additionally offer a visual database management interface in the browser."
          info="GUI sessions are recorded and subject to the same query policies as terminal sessions."
          changed={c('dbGui')}
          control={<Toggle checked={v.dbGui} onChange={(x) => set('dbGui', x)} label="GUI access" />}
        />
      </SettingCard>

      <SettingCard title="Web app access" description="Browser-based access to web applications and Remote Desktop Services." icon={<Globe className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Xecure Access web agent"
          description="Launch web applications through the Xecure Access agent."
          changed={c('tcWebAgent')}
          control={<Toggle checked={v.tcWebAgent} onChange={(x) => set('tcWebAgent', x)} label="Xecure Access web agent" />}
        />
        <SettingRow
          title="RDS flow"
          description="Launch published apps through Remote Desktop Services."
          changed={c('tcRdsFlow')}
          control={<Toggle checked={v.tcRdsFlow} onChange={(x) => set('tcRdsFlow', x)} label="RDS flow" />}
        />
        <SettingRow
          title="Web traffic proxy"
          description="Send web application traffic through the PAM proxy for inspection and recording."
          changed={c('tcWebProxyEnabled', 'tcWebProxyIp', 'tcWebProxyPort')}
          control={<Toggle checked={v.tcWebProxyEnabled} onChange={(x) => set('tcWebProxyEnabled', x)} label="Web traffic proxy" />}
        >
          <ProxyFields enabled={v.tcWebProxyEnabled}>
            <Field label="Proxy IP">
              <TextInput value={v.tcWebProxyIp} onChange={(x) => set('tcWebProxyIp', x)} className="w-full" mono />
            </Field>
            <Field label="Port">
              <TextInput type="number" value={v.tcWebProxyPort} onChange={(x) => set('tcWebProxyPort', num(x))} className="w-full" />
            </Field>
          </ProxyFields>
        </SettingRow>
      </SettingCard>
    </div>
  )
}

function SshProxySection() {
  const { values: v, set, changed } = useSettings()
  return (
    <div className="space-y-6">
      <SettingCard title="SSH tunnels" description="Reach resources inside private networks by tunnelling the connection through an SSH jump host." icon={<Network className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Allow SSH tunnels"
          description="Connect to resources through an SSH jump host when they are not directly reachable from the PAM gateway."
          info="The gateway opens an SSH tunnel to the jump host and connects to the resource from there. Tunnelled sessions are recorded and audited like direct ones."
          changed={changed.includes('sshTunnelEnabled')}
          control={<Toggle checked={v.sshTunnelEnabled} onChange={(x) => set('sshTunnelEnabled', x)} label="Allow SSH tunnels" />}
        >
          <Callout>
            {v.sshTunnelEnabled
              ? 'SSH tunnelling is on. Resources set up with a jump host are reached through it.'
              : 'SSH tunnelling is off. Resources must be directly reachable from the PAM gateway.'}
          </Callout>
        </SettingRow>
      </SettingCard>
    </div>
  )
}

function LocalAccountsSection() {
  const { values: v, set, changed } = useSettings()
  const c = (k: keyof Settings) => changed.includes(k)
  return (
    <div className="space-y-6">
      <SettingCard title="Account onboarding" description="Create a temporary local account on the target when access is granted." icon={<UserPlus className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Create local account on onboarding"
          description="When a user is granted access, create a temporary local account for them on the target server or database."
          info="The account exists only for the length of the access grant and is used for that user's sessions."
          changed={c('createLocalAccount')}
          control={<Toggle checked={v.createLocalAccount} onChange={(x) => set('createLocalAccount', x)} label="Create local account on onboarding" />}
        />
      </SettingCard>

      <SettingCard title="Account offboarding" description="What happens to local accounts when a user leaves." icon={<UserX className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Delete local account on offboarding"
          description="When a local user is offboarded, also delete the account on the target server or database."
          changed={c('deleteLocalAccount')}
          control={<Toggle checked={v.deleteLocalAccount} onChange={(x) => set('deleteLocalAccount', x)} label="Delete local account on offboarding" />}
        >
          <Callout tone={v.deleteLocalAccount ? 'amber' : 'neutral'}>
            Only accounts created by PAM are eligible. Admin and root accounts are never removed.
          </Callout>
        </SettingRow>
      </SettingCard>
    </div>
  )
}
