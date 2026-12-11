import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, Plus } from 'lucide-react'
import PageHeader from './components/PageHeader'
import CredentialModal from './components/CredentialModal'
import PolicyModal from './components/PolicyModal'
import MultiSelect from './components/MultiSelect'

// ---------- Form model ----------

type Conn = 'https' | 'ssh'
type Auth = 'aws-sigv4' | 'oauth2' | 'basic' | 'bearer' | 'ssh-password' | 'ssh-key'

export type TemplateForm = {
  name: string
  conn: Conn
  baseUrl: string
  verifyTls: boolean
  auth: Auth
  systemUsers: string[] // the saved System Users this template rotates
  // Non-secret auth config (secrets live on the System User).
  region: string
  service: string
  tokenUrl: string
  scope: string
  // Change password call (HTTPS)
  method: string
  path: string
  bodyFormat: string
  body: string
  headers: string
  // Change password call (SSH)
  commands: string
  // Success check
  statusCodes: string
  successField: string
  successValue: string
  errorField: string
  expectOutput: string
  errorPattern: string
  policy: string
}

export const authLabels: Record<Auth, string> = {
  'aws-sigv4': 'AWS Signature V4',
  oauth2: 'OAuth 2.0 client credentials',
  basic: 'Basic auth',
  bearer: 'Bearer token',
  'ssh-password': 'SSH password',
  'ssh-key': 'SSH private key',
}
const authFor: Record<Conn, Auth[]> = {
  https: ['aws-sigv4', 'oauth2', 'basic', 'bearer'],
  ssh: ['ssh-password', 'ssh-key'],
}
export const systemUsers = ['svc-pam-rotator', 'aws-iam-rotator', 'entra-graph-app', 'fortigate-admin', 'linux-root']

const secretHint: Record<Auth, string> = {
  'aws-sigv4': 'access key ID and secret access key',
  oauth2: 'client ID and client secret',
  basic: 'username and password',
  bearer: 'token',
  'ssh-password': 'username and password',
  'ssh-key': 'username and private key',
}
const configFields: Record<Auth, (keyof TemplateForm)[]> = {
  'aws-sigv4': ['region', 'service'],
  oauth2: ['tokenUrl'],
  basic: [],
  bearer: [],
  'ssh-password': [],
  'ssh-key': [],
}

export const defaultPolicies = ['Default – system user', 'Strict – privileged accounts', 'Network devices']

export const blankForm: TemplateForm = {
  name: '',
  conn: 'https',
  baseUrl: '',
  verifyTls: true,
  auth: 'basic',
  systemUsers: [],
  region: '',
  service: '',
  tokenUrl: '',
  scope: '',
  method: 'POST',
  path: '',
  bodyFormat: 'json',
  body: '{\n  "username": "{username}",\n  "password": "{new_password}"\n}',
  headers: '{}',
  commands: '',
  statusCodes: '200',
  successField: '',
  successValue: '',
  errorField: '',
  expectOutput: '',
  errorPattern: '',
  policy: defaultPolicies[0],
}

// Pre-configured templates open the same page with these values filled in.
export const presetForms: Record<string, { note: string; form: Partial<TemplateForm> }> = {
  'aws-iam': {
    note: 'The access key needs iam:UpdateLoginProfile on the target users. The user must already have console access; UpdateLoginProfile does not create it. Password policy: 8–128 characters, at least three character types, and no stricter than the AWS account’s own IAM password policy.',
    form: {
      name: 'AWS IAM (console password)',
      baseUrl: 'https://iam.amazonaws.com',
      auth: 'aws-sigv4',
      systemUsers: ['aws-iam-rotator'],
      region: 'us-east-1',
      service: 'iam',
      method: 'POST',
      path: '/',
      bodyFormat: 'form',
      body: '{\n  "Action": "UpdateLoginProfile",\n  "Version": "2010-05-08",\n  "UserName": "{username}",\n  "Password": "{new_password}",\n  "PasswordResetRequired": "false"\n}',
    },
  },
  entra: {
    note: 'The app registration needs permission to update user password profiles in Microsoft Graph, with admin consent. Replace {tenant} in the token URL with your directory (tenant) ID.',
    form: {
      name: 'Microsoft Entra ID',
      baseUrl: 'https://graph.microsoft.com/v1.0',
      auth: 'oauth2',
      systemUsers: ['entra-graph-app'],
      tokenUrl: 'https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token',
      scope: 'https://graph.microsoft.com/.default',
      method: 'PATCH',
      path: '/users/{username}',
      body: '{\n  "passwordProfile": {\n    "password": "{new_password}",\n    "forceChangePasswordNextSignIn": false\n  }\n}',
      statusCodes: '204',
      errorField: 'error.message',
    },
  },
  fortigate: {
    note: 'The SSH account needs a profile that can edit administrators (super_admin, or a custom profile with admin access). The new password must meet the FortiGate’s own password policy.',
    form: {
      name: 'FortiGate firewall (SSH)',
      conn: 'ssh',
      baseUrl: 'ssh://',
      auth: 'ssh-password',
      systemUsers: ['fortigate-admin'],
      commands: 'config system admin\n  edit {username}\n    set password {new_password}\n  next\nend',
      errorPattern: 'Command fail',
    },
  },
}

// ---------- Inputs ----------

const control =
  'w-full rounded-md border bg-white px-3 text-[13px] text-zinc-800 placeholder:text-zinc-400 focus:ring-2 focus:outline-none'
const ok = 'border-zinc-200 focus:border-brand focus:ring-brand/15'
const bad = 'border-red-300 focus:border-red-400 focus:ring-red-500/15'

function Field({ label, required, hint, error, children, className = '' }: { label: string; required?: boolean; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-medium text-zinc-800">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      {children}
      {error ? <span className="mt-1.5 block text-[12px] text-red-600">{error}</span> : hint && <span className="mt-1.5 block text-[12px] leading-5 text-zinc-500">{hint}</span>}
    </label>
  )
}

function Input({ value, onChange, placeholder, type = 'text', invalid }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; invalid?: boolean }) {
  return <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${control} h-9 ${invalid ? bad : ok}`} />
}

function Select({ value, onChange, options, invalid, label }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; invalid?: boolean; label?: string }) {
  return (
    <div className="relative">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${control} ${invalid ? bad : ok} h-9 appearance-none pr-9 ${value ? '' : 'text-zinc-400'}`}>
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

function Code({ value, onChange, rows = 6, invalid }: { value: string; onChange: (v: string) => void; rows?: number; invalid?: boolean }) {
  return (
    <textarea
      value={value}
      rows={rows}
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }}
      className={`${control} ${invalid ? bad : ok} resize-y py-2 text-[12.5px] leading-5`}
    />
  )
}


function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="px-6 py-5">
      <h3 className="text-[15px] leading-6 font-semibold text-zinc-900">{title}</h3>
      {description && <p className="text-[13px] text-zinc-500">{description}</p>}
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">{children}</div>
    </section>
  )
}

// Optional fields stay out of the way until asked for. Opens by itself when one of them has an error.
function Advanced({ hasError, children }: { hasError?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const shown = open || hasError
  return (
    <div className="col-span-2">
      <button
        type="button"
        aria-expanded={!!shown}
        onClick={() => setOpen(!shown)}
        className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:text-[#3f63e8]"
      >
        Advanced settings
        <ChevronDown className={`h-4 w-4 transition-transform ${shown ? 'rotate-180' : ''}`} />
      </button>
      {shown && <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">{children}</div>}
    </div>
  )
}

// Secondary button that sits beside a dropdown.
function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-brand/30 bg-brand/[0.04] px-3.5 text-[13px] font-medium whitespace-nowrap text-brand hover:bg-brand/[0.08]"
    >
      <Plus className="h-4 w-4" /> {children}
    </button>
  )
}

// ---------- Steps ----------

const steps = [
  { title: 'Target system', description: 'Name and connection' },
  { title: 'Users & policy', description: 'System users and password policy' },
  { title: 'Auth & change call', description: 'Sign-in and change request' },
]

type Errors = Partial<Record<keyof TemplateForm, string>>

function validate(step: number, f: TemplateForm): Errors {
  const e: Errors = {}
  const need = (k: keyof TemplateForm, msg = 'Required') => {
    if (!String(f[k]).trim()) e[k] = msg
  }
  if (step === 0) {
    need('name')
    if (f.conn === 'https') {
      if (!/^https?:\/\/\S+/.test(f.baseUrl.trim())) e.baseUrl = 'Enter a URL that starts with https://'
    } else if (!/^ssh:\/\/\S+/.test(f.baseUrl.trim())) e.baseUrl = 'Enter a host like ssh://10.0.0.1:22'
  }
  if (step === 1) {
    if (f.systemUsers.length === 0) e.systemUsers = 'Choose at least one system user, or add a new one'
    need('policy')
  }
  if (step === 2) {
    configFields[f.auth].forEach((k) => need(k))
    if (f.conn === 'https') {
      need('path')
      if (!f.body.includes('{new_password}')) e.body = 'The body must contain {new_password}.'
      try {
        if (f.headers.trim()) JSON.parse(f.headers)
      } catch {
        e.headers = 'Not valid JSON.'
      }
    } else if (!f.commands.includes('{new_password}')) e.commands = 'The commands must contain {new_password}.'
  }
  return e
}

// True once every required field on the step is non-empty.
function filled(step: number, f: TemplateForm): boolean {
  const has = (v: string) => v.trim() !== ''
  if (step === 0) return has(f.name) && has(f.baseUrl) && f.baseUrl.trim() !== 'ssh://'
  if (step === 1) return f.systemUsers.length > 0 && has(f.policy)
  return configFields[f.auth].every((k) => has(String(f[k]))) && (f.conn === 'ssh' ? has(f.commands) : has(f.path))
}

function Stepper({ current, done, onGo }: { current: number; done: number; onGo: (i: number) => void }) {
  return (
    <ol className="flex items-start">
      {steps.map((s, i) => {
        const complete = i < current
        const active = i === current
        const reachable = i <= done
        return (
          <li key={s.title} className="flex flex-1 items-start last:flex-none">
            <button
              type="button"
              disabled={!reachable}
              onClick={() => onGo(i)}
              aria-current={active ? 'step' : undefined}
              className="flex items-start gap-3 text-left disabled:cursor-default"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold transition-colors ${
                  active ? 'bg-brand text-white ring-4 ring-brand/15' : complete ? 'bg-brand/10 text-brand' : 'border border-zinc-300 bg-white text-zinc-400'
                }`}
              >
                {complete ? <Check className="h-4 w-4" strokeWidth={2.5} /> : i + 1}
              </span>
              <span className="pt-0.5">
                <span className={`block text-[13.5px] leading-5 font-medium ${active || complete ? 'text-zinc-900' : 'text-zinc-500'}`}>{s.title}</span>
                <span className="block whitespace-nowrap text-[12px] text-zinc-500">{s.description}</span>
              </span>
            </button>
            {i < steps.length - 1 && <span className={`mx-4 mt-4 h-px min-w-6 flex-1 ${complete ? 'bg-brand/40' : 'bg-zinc-200'}`} />}
          </li>
        )
      })}
    </ol>
  )
}

export default function TemplateFormPage({
  presetId,
  onBack,
  onSave,
}: {
  presetId: string | null
  onBack: () => void
  onSave: (f: TemplateForm) => void
}) {
  const preset = presetId ? presetForms[presetId] : undefined
  const [f, setF] = useState<TemplateForm>({ ...blankForm, ...preset?.form })
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(0) // furthest step reached
  const [errors, setErrors] = useState<Errors>({})
  const topRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [step])

  const set = <K extends keyof TemplateForm>(k: K) => (v: TemplateForm[K]) => {
    setF((p) => ({ ...p, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }
  // New System Users and policies are created in a dialog, then picked here.
  const [users, setUsers] = useState(systemUsers)
  const [policies, setPolicies] = useState(defaultPolicies)
  const [dialog, setDialog] = useState<'user' | 'policy' | null>(null)
  const closeDialog = () => setDialog(null)

  const setConn = (conn: Conn) => {
    setF((p) => ({ ...p, conn, auth: authFor[conn][0], baseUrl: p.baseUrl || (conn === 'ssh' ? 'ssh://' : '') }))
    setErrors({})
  }

  const next = () => {
    const e = validate(step, f)
    setErrors(e)
    if (Object.keys(e).length) return
    if (step === steps.length - 1) return onSave(f)
    setStep(step + 1)
    setDone((d) => Math.max(d, step + 1))
  }

  const isSsh = f.conn === 'ssh'
  // Next is enabled once this step's required fields have something in them.
  // Format problems (a URL without https://, a body without {new_password}) are shown by Next.
  const ready = filled(step, f)

  return (
    <div className="flex min-h-full flex-col">
      <div ref={topRef} />
      <PageHeader
        top={
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 hover:text-brand">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to templates
          </button>
        }
        title={preset ? `New template from ${preset.form.name}` : 'Custom template'}
        subtitle="Three short steps: the target system, its users and password policy, then how PAM signs in and changes the password."
      />

      <div className="flex-1 px-8 py-6">
        <div className="space-y-5">
          <Stepper current={step} done={done} onGo={(i) => (setErrors({}), setStep(i))} />

          {preset && step === 0 && (
            <div className="flex gap-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-[13px] leading-5 text-sky-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <p>{preset.note}</p>
            </div>
          )}

          <div className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
            {step === 0 && (
              <Group title="Target system" description="What this template rotates passwords on.">
                <Field label="Name" required error={errors.name}>
                  <Input value={f.name} onChange={set('name')} placeholder="e.g. Billing app admin" invalid={!!errors.name} />
                </Field>
                <Field label="Connection type">
                  <Select
                    value={f.conn}
                    onChange={(v) => setConn(v as Conn)}
                    options={[
                      { value: 'https', label: 'HTTPS API' },
                      { value: 'ssh', label: 'SSH' },
                    ]}
                  />
                </Field>
                <Field label={isSsh ? 'Host' : 'Base URL'} required error={errors.baseUrl} className="col-span-2">
                  <Input value={f.baseUrl} onChange={set('baseUrl')} placeholder={isSsh ? 'ssh://10.0.0.1:22' : 'https://app.example.com/api'} invalid={!!errors.baseUrl} />
                </Field>
                {!isSsh && (
                  <div className="col-span-2">
                    <label className="flex items-center gap-2.5 text-[13px] font-medium text-zinc-800">
                      <input type="checkbox" checked={f.verifyTls} onChange={(e) => set('verifyTls')(e.target.checked)} className="h-4 w-4 rounded border-zinc-300 accent-brand" />
                      Verify TLS certificate
                    </label>
                    <p className="mt-1 pl-[26px] text-[12px] text-zinc-500">Turn off only for an internal webapp with a self-signed certificate.</p>
                  </div>
                )}
              </Group>
            )}

            {step === 1 && (
              <>
                <Group title="System users" description="The accounts whose passwords this template rotates.">
                  <div className="col-span-2">
                    <span className="mb-1.5 block text-[13px] font-medium text-zinc-800">
                      System users<span className="ml-0.5 text-red-500">*</span>
                    </span>
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <MultiSelect label="System users" value={f.systemUsers} onChange={set('systemUsers')} options={users} invalid={!!errors.systemUsers} />
                      </div>
                      <AddButton onClick={() => setDialog('user')}>Add new user</AddButton>
                    </div>
                    {errors.systemUsers ? (
                      <span className="mt-1.5 block text-[12px] text-red-600">{errors.systemUsers}</span>
                    ) : (
                      <span className="mt-1.5 block text-[12px] leading-5 text-zinc-500">Pick one or more. Each user's stored credentials are used to sign in.</span>
                    )}
                  </div>
                </Group>
                <Group title="Password policy" description="Rules for the new passwords this template sets.">
                  <div className="col-span-2">
                    <span className="mb-1.5 block text-[13px] font-medium text-zinc-800">
                      Password policy<span className="ml-0.5 text-red-500">*</span>
                    </span>
                    <div className="flex gap-2">
                      <div className="min-w-0 flex-1">
                        <Select label="Password policy" value={f.policy} onChange={set('policy')} options={policies.map((p) => ({ value: p, label: p }))} />
                      </div>
                      <AddButton onClick={() => setDialog('policy')}>New policy</AddButton>
                    </div>
                    <span className="mt-1.5 block text-[12px] leading-5 text-zinc-500">
                      New passwords for every system user rotated through this template are generated under this policy. Pick one the target accepts, or create a new one.
                    </span>
                  </div>
                </Group>
              </>
            )}

            {step === 2 && (
              <>
                <Group title="Authentication" description="How PAM signs in to change the password.">
                  <Field label="Authentication method" required className="col-span-2" hint={`Uses each system user's stored ${secretHint[f.auth]}.`}>
                    <Select value={f.auth} onChange={(v) => set('auth')(v as Auth)} options={authFor[f.conn].map((a) => ({ value: a, label: authLabels[a] }))} />
                  </Field>
                  {f.auth === 'aws-sigv4' && (
                    <>
                      <Field label="Region" required error={errors.region}>
                        <Input value={f.region} onChange={set('region')} placeholder="us-east-1" invalid={!!errors.region} />
                      </Field>
                      <Field label="Service" required error={errors.service}>
                        <Input value={f.service} onChange={set('service')} placeholder="iam" invalid={!!errors.service} />
                      </Field>
                    </>
                  )}
                  {f.auth === 'oauth2' && (
                    <>
                      <Field label="Token URL" required error={errors.tokenUrl} className="col-span-2">
                        <Input value={f.tokenUrl} onChange={set('tokenUrl')} placeholder="https://login.example.com/oauth2/token" invalid={!!errors.tokenUrl} />
                      </Field>
                      <Advanced>
                        <Field label="Scope" hint="Optional." className="col-span-2">
                          <Input value={f.scope} onChange={set('scope')} />
                        </Field>
                      </Advanced>
                    </>
                  )}
                </Group>

                <Group title="Change password call" description={isSsh ? 'Commands run over SSH to set the new password.' : 'The request that sets the new password.'}>
                  {isSsh ? (
                    <Field
                      label="Commands"
                      required
                      error={errors.commands}
                      hint="One per line. Placeholders: {username}, {new_password}, {current_password}."
                      className="col-span-2"
                    >
                      <Code value={f.commands} onChange={set('commands')} rows={5} invalid={!!errors.commands} />
                    </Field>
                  ) : (
                    <>
                      <div className="col-span-2 grid grid-cols-[140px_1fr] gap-4">
                        <Field label="Method">
                          <Select value={f.method} onChange={set('method')} options={['POST', 'PUT', 'PATCH'].map((m) => ({ value: m, label: m }))} />
                        </Field>
                        <Field label="Path" required error={errors.path}>
                          <Input value={f.path} onChange={set('path')} placeholder="/users/{username}/password" invalid={!!errors.path} />
                        </Field>
                      </div>
                      <Field
                        label="Request body (JSON)"
                        error={errors.body}
                        hint="Placeholders you can use in the path and body: {username}, {new_password}, {current_password}. The body must contain {new_password}."
                        className="col-span-2"
                      >
                        <Code value={f.body} onChange={set('body')} rows={7} invalid={!!errors.body} />
                      </Field>
                    </>
                  )}

                  <Advanced hasError={!!errors.headers}>
                    {!isSsh && (
                      <>
                        <Field label="Body format" hint="How the body is sent. JSON unless the API expects a form." className="col-span-2">
                          <Select
                            value={f.bodyFormat}
                            onChange={set('bodyFormat')}
                            options={[
                              { value: 'json', label: 'JSON' },
                              { value: 'form', label: 'Form (URL-encoded)' },
                            ]}
                          />
                        </Field>
                        <Field label="Extra headers (JSON)" error={errors.headers} hint="Optional. Authentication headers are added by the auth method." className="col-span-2">
                          <Code value={f.headers} onChange={set('headers')} rows={3} invalid={!!errors.headers} />
                        </Field>
                      </>
                    )}
                    <div className="col-span-2 border-t border-zinc-100 pt-4">
                      <p className="text-[13px] font-semibold text-zinc-900">Success check</p>
                      <p className="text-[12px] text-zinc-500">How PAM knows the change worked.</p>
                    </div>
                    {isSsh ? (
                      <>
                        <Field label="Expected output (optional)" hint="Text that appears when the change succeeds.">
                          <Input value={f.expectOutput} onChange={set('expectOutput')} />
                        </Field>
                        <Field label="Error pattern (optional)" hint="Text that means the change failed.">
                          <Input value={f.errorPattern} onChange={set('errorPattern')} placeholder="Command fail" />
                        </Field>
                      </>
                    ) : (
                      <>
                        <Field label="Success status codes" hint="Comma-separated. Leave blank to accept any 2xx response." className="col-span-2">
                          <Input value={f.statusCodes} onChange={set('statusCodes')} placeholder="200" />
                        </Field>
                        <Field label="Success field (optional)">
                          <Input value={f.successField} onChange={set('successField')} placeholder="result.status" />
                        </Field>
                        <Field label="Success value (optional)">
                          <Input value={f.successValue} onChange={set('successValue')} placeholder="ok" />
                        </Field>
                        <Field label="Error message field (optional)" hint="Dot path to the error message in the JSON response, e.g. error.message." className="col-span-2">
                          <Input value={f.errorField} onChange={set('errorField')} placeholder="error.message" />
                        </Field>
                      </>
                    )}
                  </Advanced>
                </Group>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-zinc-200 bg-white/95 px-8 py-3 shadow-[0_-4px_12px_rgba(16,24,40,0.05)] backdrop-blur">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="h-9 rounded-md px-3 text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
            Cancel
          </button>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-zinc-500">
              Step {step + 1} of {steps.length}
            </span>
            {step > 0 && (
              <button onClick={() => (setErrors({}), setStep(step - 1))} className="h-9 rounded-md border border-zinc-200 px-3.5 text-[13px] font-medium text-zinc-700 hover:bg-zinc-50">
                Back
              </button>
            )}
            <button
              onClick={next}
              disabled={!ready}
              title={ready ? undefined : "Fill in the required fields to continue"}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-4 text-[13px] font-medium text-white hover:bg-[#3f63e8] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
            >
              {step === steps.length - 1 ? (
                <>
                  <Check className="h-4 w-4" /> Save template
                </>
              ) : (
                <>
                  Next <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>


      {dialog === 'user' && (
        <CredentialModal
          existing={users}
          onClose={closeDialog}
          onAdd={(name) => {
            setUsers((u) => [...u, name])
            set('systemUsers')([...f.systemUsers, name])
            closeDialog()
          }}
        />
      )}
      {dialog === 'policy' && (
        <PolicyModal
          existing={policies}
          onClose={closeDialog}
          onAdd={(name) => {
            setPolicies((p) => [...p, name])
            set('policy')(name)
            closeDialog()
          }}
        />
      )}
    </div>
  )
}
