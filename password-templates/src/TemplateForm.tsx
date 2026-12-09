import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, Plus } from 'lucide-react'
import PageHeader from './components/PageHeader'

// ---------- Form model ----------

type Conn = 'https' | 'ssh'
type Auth = 'aws-sigv4' | 'oauth2' | 'basic' | 'bearer' | 'ssh-password' | 'ssh-key'

export type TemplateForm = {
  name: string
  conn: Conn
  baseUrl: string
  verifyTls: boolean
  auth: Auth
  systemUser: string // the saved System User PAM signs in as
  // Secrets for a new System User, and non-secret auth config.
  accessKeyId: string
  region: string
  service: string
  secretAccessKey: string
  tokenUrl: string
  clientId: string
  clientSecret: string
  scope: string
  username: string
  password: string
  token: string
  privateKey: string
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

// Secrets come from the System User when one is picked; config fields always show.
const secretFields: Record<Auth, (keyof TemplateForm)[]> = {
  'aws-sigv4': ['accessKeyId', 'secretAccessKey'],
  oauth2: ['clientId', 'clientSecret'],
  basic: ['username', 'password'],
  bearer: ['token'],
  'ssh-password': ['username', 'password'],
  'ssh-key': ['username', 'privateKey'],
}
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

const policies = ['Default – system user', 'Strict – privileged accounts', 'Network devices']

export const blankForm: TemplateForm = {
  name: '',
  conn: 'https',
  baseUrl: '',
  verifyTls: true,
  auth: 'basic',
  systemUser: '',
  accessKeyId: '',
  region: '',
  service: '',
  secretAccessKey: '',
  tokenUrl: '',
  clientId: '',
  clientSecret: '',
  scope: '',
  username: '',
  password: '',
  token: '',
  privateKey: '',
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
  policy: policies[0],
}

// Pre-configured templates open the same page with these values filled in.
export const presetForms: Record<string, { note: string; form: Partial<TemplateForm> }> = {
  'aws-iam': {
    note: 'The access key needs iam:UpdateLoginProfile on the target users. The user must already have console access; UpdateLoginProfile does not create it. Password policy: 8–128 characters, at least three character types, and no stricter than the AWS account’s own IAM password policy.',
    form: {
      name: 'AWS IAM (console password)',
      baseUrl: 'https://iam.amazonaws.com',
      auth: 'aws-sigv4',
      systemUser: 'aws-iam-rotator',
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
      systemUser: 'entra-graph-app',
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
      systemUser: 'fortigate-admin',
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

// On wide screens a step's sections sit side by side; `wide` spans both columns.
function Group({ title, description, children, wide }: { title: string; description?: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`px-6 py-5 ${wide ? 'lg:col-span-2' : ''}`}>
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

// ---------- Steps ----------

const steps = [
  { title: 'Connection', description: 'Name and target system' },
  { title: 'Auth & change call', description: 'Sign-in and change request' },
  { title: 'Verify & policy', description: 'Success check and password rules' },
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
    configFields[f.auth].forEach((k) => need(k))
    need('systemUser', 'Choose a system user, or add a new one')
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
  if (step === 2) need('policy')
  return e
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
  // Adding a System User inline, without leaving the template.
  const [users, setUsers] = useState(systemUsers)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [nuErr, setNuErr] = useState<Errors & { name?: string }>({})
  const setS = <K extends keyof TemplateForm>(k: K) => (v: TemplateForm[K]) => {
    setF((p) => ({ ...p, [k]: v }))
    setNuErr((e) => ({ ...e, [k]: undefined }))
  }
  const addUser = () => {
    const e: Errors & { name?: string } = {}
    const name = newName.trim()
    if (!name) e.name = 'Required'
    else if (users.includes(name)) e.name = 'A system user with this name already exists'
    secretFields[f.auth].forEach((k) => {
      if (!String(f[k]).trim()) e[k] = 'Required'
    })
    setNuErr(e)
    if (Object.keys(e).length) return
    setUsers((u) => [...u, name])
    set('systemUser')(name)
    setNewName('')
    setAdding(false)
  }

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
        subtitle="Three short steps: connection, authentication, then the success check and policy."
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

          <div className="grid divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {step === 0 && (
              <Group wide title="Target system" description="What this template rotates passwords on.">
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
                  <Advanced>
                    <div className="col-span-2">
                      <label className="flex items-center gap-2.5 text-[13px] font-medium text-zinc-800">
                        <input type="checkbox" checked={f.verifyTls} onChange={(e) => set('verifyTls')(e.target.checked)} className="h-4 w-4 rounded border-zinc-300 accent-brand" />
                        Verify TLS certificate
                      </label>
                      <p className="mt-1 pl-[26px] text-[12px] text-zinc-500">Turn off only for an internal webapp with a self-signed certificate.</p>
                    </div>
                  </Advanced>
                )}
              </Group>
            )}

            {step === 1 && (
              <>
                <Group title="Credentials" description="How PAM signs in to change the password.">
                  <Field label="Auth method" required className="col-span-2">
                    <Select value={f.auth} onChange={(v) => set('auth')(v as Auth)} options={authFor[f.conn].map((a) => ({ value: a, label: authLabels[a] }))} />
                  </Field>
                  <div className="col-span-2">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[13px] font-medium text-zinc-800">
                        System user<span className="ml-0.5 text-red-500">*</span>
                      </span>
                      {!adding && (
                        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:text-[#3f63e8]">
                          <Plus className="h-3.5 w-3.5" /> Add new user
                        </button>
                      )}
                    </div>
                    <Select
                      value={f.systemUser}
                      onChange={set('systemUser')}
                      invalid={!!errors.systemUser}
                      label="System user"
                      options={[{ value: '', label: 'Select…' }, ...users.map((u) => ({ value: u, label: u }))]}
                    />
                    {errors.systemUser ? (
                      <span className="mt-1.5 block text-[12px] text-red-600">{errors.systemUser}</span>
                    ) : (
                      <span className="mt-1.5 block text-[12px] leading-5 text-zinc-500">Its stored {secretHint[f.auth]} are used to sign in.</span>
                    )}

                    {adding && (
                      <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50/60 p-4">
                        <p className="text-[13px] font-semibold text-zinc-900">New system user</p>
                        <p className="text-[12px] text-zinc-500">Saved to System Users and selected for this template.</p>
                        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
                          <Field label="Name" required error={nuErr.name} className="col-span-2">
                            <Input value={newName} onChange={(v) => (setNewName(v), setNuErr((e) => ({ ...e, name: undefined })))} placeholder="e.g. billing-rotator" invalid={!!nuErr.name} />
                          </Field>
                          {f.auth === 'aws-sigv4' && (
                            <>
                              <Field label="Access key ID" required error={nuErr.accessKeyId}>
                                <Input value={f.accessKeyId} onChange={setS('accessKeyId')} placeholder="AKIA…" invalid={!!nuErr.accessKeyId} />
                              </Field>
                              <Field label="Secret access key" required error={nuErr.secretAccessKey}>
                                <Input type="password" value={f.secretAccessKey} onChange={setS('secretAccessKey')} invalid={!!nuErr.secretAccessKey} />
                              </Field>
                            </>
                          )}
                          {f.auth === 'oauth2' && (
                            <>
                              <Field label="Client ID" required error={nuErr.clientId}>
                                <Input value={f.clientId} onChange={setS('clientId')} invalid={!!nuErr.clientId} />
                              </Field>
                              <Field label="Client secret" required error={nuErr.clientSecret}>
                                <Input type="password" value={f.clientSecret} onChange={setS('clientSecret')} invalid={!!nuErr.clientSecret} />
                              </Field>
                            </>
                          )}
                          {(f.auth === 'basic' || f.auth === 'ssh-password' || f.auth === 'ssh-key') && (
                            <Field label="Username" required error={nuErr.username} className={f.auth === 'ssh-key' ? 'col-span-2' : ''}>
                              <Input value={f.username} onChange={setS('username')} placeholder="admin" invalid={!!nuErr.username} />
                            </Field>
                          )}
                          {(f.auth === 'basic' || f.auth === 'ssh-password') && (
                            <Field label="Password" required error={nuErr.password}>
                              <Input type="password" value={f.password} onChange={setS('password')} invalid={!!nuErr.password} />
                            </Field>
                          )}
                          {f.auth === 'ssh-key' && (
                            <Field label="Private key" required error={nuErr.privateKey} className="col-span-2">
                              <Code value={f.privateKey} onChange={setS('privateKey')} rows={4} invalid={!!nuErr.privateKey} />
                            </Field>
                          )}
                          {f.auth === 'bearer' && (
                            <Field label="Token" required error={nuErr.token} className="col-span-2">
                              <Input type="password" value={f.token} onChange={setS('token')} invalid={!!nuErr.token} />
                            </Field>
                          )}
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                          <button type="button" onClick={() => (setAdding(false), setNuErr({}))} className="h-8 rounded-md px-3 text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
                            Cancel
                          </button>
                          <button type="button" onClick={addUser} className="h-8 rounded-md bg-brand px-3.5 text-[13px] font-medium text-white hover:bg-[#3f63e8]">
                            Add user
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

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
                      <Advanced hasError={!!errors.headers}>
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
                      </Advanced>
                    </>
                  )}
                </Group>
              </>
            )}

            {step === 2 && (
              <>
                <Group title="Success check" description="How PAM knows the change worked.">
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
                      <Advanced>
                        <Field label="Success field (optional)">
                          <Input value={f.successField} onChange={set('successField')} placeholder="result.status" />
                        </Field>
                        <Field label="Success value (optional)">
                          <Input value={f.successValue} onChange={set('successValue')} placeholder="ok" />
                        </Field>
                        <Field label="Error message field (optional)" hint="Dot path to the error message in the JSON response, e.g. error.message." className="col-span-2">
                          <Input value={f.errorField} onChange={set('errorField')} placeholder="error.message" />
                        </Field>
                      </Advanced>
                    </>
                  )}
                </Group>
                <Group title="Password policy" description="Rules for the new passwords this template sets.">
                  <Field
                    label="Password policy"
                    required
                    hint="New passwords for every system user rotated through this template are generated under this policy, not the one on their rotation policy. Choose one the target accepts, or create one under Password Policy."
                    className="col-span-2"
                  >
                    <Select value={f.policy} onChange={set('policy')} options={policies.map((p) => ({ value: p, label: p }))} />
                  </Field>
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
            <button onClick={next} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-4 text-[13px] font-medium text-white hover:bg-[#3f63e8]">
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
    </div>
  )
}
