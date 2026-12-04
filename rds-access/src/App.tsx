import { useEffect, useRef, useState } from "react";
import {
  AppWindow,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FileDown,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Monitor,
  Server,
  X,
} from "lucide-react";

type Method = "web" | "application";
type RdsOption = "terminal" | "gui" | "web";

// RDS options per account kind. Web accounts open in the browser; their .rdp download is a separate section.
const RDS_OPTIONS: Record<"session" | "web", { id: RdsOption; label: string; description: string }[]> = {
  session: [
    { id: "terminal", label: "Terminal", description: "Open a command-line session directly in your browser." },
    { id: "gui", label: "GUI", description: "Launch a full graphical desktop session in your browser." },
  ],
  web: [
    { id: "web", label: "Browser", description:"Open the RDS session directly in your browser." },
  ],
};
type AppOption = "dbeaver" | "pgadmin" | "xecure";

// Application options per account kind: web accounts launch through the Xecure Access agent.
const APP_OPTIONS: Record<"session" | "web", { id: AppOption; label: string; description: string }[]> = {
  session: [
    { id: "dbeaver", label: "DBeaver", description: "Connect using the DBeaver database client." },
    { id: "pgadmin", label: "pgAdmin", description: "Connect using the pgAdmin PostgreSQL client." },
  ],
  web: [
    { id: "xecure", label: "Xecure Access", description: "Launch through the Xecure Access desktop agent." },
  ],
};

const RESOURCE = "http://10.20.0.94:8766/login";

type Account = {
  id: string;
  label: string;
  user: string;
  // Accounts without connect methods only expose host credentials.
  hasMethods: boolean;
  rdsKind?: "session" | "web";
  host: {
    host: string;
    port: string;
    username: string;
    password: string;
    expires: string;
    sid?: string;
    // mTLS accounts authenticate with downloadable certificates instead of a password.
    certificates?: boolean;
  };
};

const CERT_FORMATS = [
  {
    id: "pem",
    label: ".pem (separate files)",
    files: [
      { label: "CA Certificate", file: "ca.pem" },
      { label: "Client Certificate", file: "client-cert.pem" },
      { label: "Client Key", file: "client-key.pem" },
    ],
    password: false,
  },
  {
    id: "pem-combined",
    label: "Client Cert and Key (.pem)",
    files: [
      { label: "Client Certificate and Key (PEM)", file: "client.pem" },
      { label: "CA Certificate", file: "ca.pem" },
    ],
    password: false,
  },
  {
    id: "p12",
    label: ".p12",
    files: [{ label: "Certificate Bundle (PKCS12)", file: "bundle.p12" }],
    password: true,
  },
  {
    id: "jks-p12",
    label: "CA (.jks) + Client (.p12)",
    files: [
      { label: "Client Certificate and Key (PKCS12)", file: "client.p12" },
      { label: "CA Truststore (JKS)", file: "truststore.jks" },
    ],
    password: true,
  },
  {
    id: "p12-pem",
    label: "Client (.p12) + CA (.pem)",
    files: [
      { label: "Client Certificate and Key (PKCS12)", file: "client.p12" },
      { label: "CA Certificate", file: "ca.pem" },
    ],
    password: true,
  },
];

const ACCOUNTS: Account[] = [
  {
    id: "a1",
    label: "http://10.20.0.44:8766/login",
    user: "svc-portal (web)",
    hasMethods: true,
    rdsKind: "web",
    host: {
      host: "pam.miniorange.in",
      port: "3389",
      username: "MO-10015-b2459b32-bc20-43c5-bd8c-6fd4cc30700a",
      password: "Xc9!vQ2#mLp7@tRw4zKe",
      expires: "02 December 2026, 12:31",
    },
  },
  {
    id: "a2",
    label: "http://10.20.0.51:8766/login",
    user: "svc-reporting",
    hasMethods: true,
    host: {
      host: "pam.miniorange.in",
      port: "3389",
      username: "MO-10022-7f31c0de-41aa-4b8e-9a52-1c03be7d2f19",
      password: "Rt4$kWz8!pNq2&hVs6Lm",
      expires: "15 January 2027, 09:00",
    },
  },
  {
    id: "a3",
    label: "oracle-mtls-test (127.0.0.1)",
    user: "oracle-mtls-su",
    hasMethods: false,
    host: {
      host: "pam.miniorange.in",
      port: "1521",
      username: "MO-10031-c84e2b17-5d9f-4e62-b0a3-8e71f4d9a256",
      password: "Lp3#nVx7!qBz9@wYt2Kd",
      expires: "28 February 2027, 18:45",
    },
  },
  {
    id: "a4",
    label: "oracle (127.0.0.1)",
    user: "oracle-cert-user",
    hasMethods: false,
    host: {
      host: "localhost",
      port: "1522",
      username: "user",
      sid: "XE",
      password: "Kd8!rTq2#vLm",
      expires: "20 minutes",
      certificates: true,
    },
  },
];

function HostRow({
  label,
  value,
  secret,
  copyable = true,
}: {
  label: string;
  value: string;
  secret?: boolean;
  copyable?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <HostCell label={label}>
      <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-slate-900">
        {secret && !visible ? "\u2022".repeat(18) : value}
      </span>
      {secret && (
        <button
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      )}
      {copyable && (
        <button
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="rounded-md p-1.5 text-indigo-600 transition hover:bg-indigo-50"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </button>
      )}
    </HostCell>
  );
}

function HostCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(96px,35%)_1fr] border-b border-slate-200 last:border-0 sm:grid-cols-[190px_1fr]">
      <div className="border-r border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600">
        {label}
      </div>
      <div className="flex min-h-[44px] min-w-0 items-center gap-2 px-3.5 py-1.5">{children}</div>
    </div>
  );
}

// Builds a minimal .rdp file for the account so a native Remote Desktop client can open it.
function downloadRdp(account: Account) {
  const { host, port, username } = account.host;
  const body = [
    `full address:s:${host}:${port}`,
    `username:s:${username}`,
    "prompt for credentials:i:1",
    "screen mode id:i:2",
    "authentication level:i:2",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "application/x-rdp" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${account.user.replace(/[^a-z0-9-]+/gi, "-").replace(/-+$/, "")}.rdp`;
  a.click();
  URL.revokeObjectURL(url);
}

function CertificateDownloads({ account }: { account: Account }) {
  const [formatId, setFormatId] = useState(CERT_FORMATS[0].id);
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const format = CERT_FORMATS.find((f) => f.id === formatId) ?? CERT_FORMATS[0];

  // Placeholder payload; a real backend would stream the issued certificate.
  const download = (file: string) => {
    const body = `# ${file}\n# Issued for ${account.host.username}@${account.host.host}:${account.host.port}\n`;
    const url = URL.createObjectURL(new Blob([body], { type: "application/octet-stream" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = file;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(file);
    setTimeout(() => setDownloaded((d) => (d === file ? null : d)), 1800);
  };

  return (
    <section aria-labelledby="downloads-title">
      <p
        id="downloads-title"
        className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-500 uppercase"
      >
        <Download className="size-3.5" />
        Downloads
      </p>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <div>
            <p className="text-[13px] font-medium text-slate-900">Certificate format</p>
            <p className="text-[11px] text-slate-500">
              Files below update for the selected format.
            </p>
          </div>
          <div className="relative">
            <select
              value={formatId}
              onChange={(e) => setFormatId(e.target.value)}
              aria-label="Certificate format"
              className="cursor-pointer appearance-none rounded-md border border-slate-300 bg-white py-1.5 pr-8 pl-2.5 text-[13px] text-slate-900 shadow-sm transition hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            >
              {CERT_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>
        {format.files.map((f) => (
          <HostCell key={`${format.id}-${f.file}`} label={f.label}>
            <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-slate-900">
              {f.file}
            </span>
            <button
              onClick={() => download(f.file)}
              aria-label={`Download ${f.label}`}
              title={`Download ${f.file}`}
              className="rounded-md p-1.5 text-indigo-600 transition hover:bg-indigo-50"
            >
              {downloaded === f.file ? (
                <Check className="size-4" />
              ) : (
                <Download className="size-4" />
              )}
            </button>
          </HostCell>
        ))}
        {/* PKCS12 bundles are password-protected; keep the password last for every format. */}
        {format.password && <HostRow label="Password" value={account.host.password} secret />}
      </div>
    </section>
  );
}

function HostConnectInfoSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-500 uppercase">
        <Loader2 className="size-3.5 animate-spin text-indigo-600" />
        Fetching host connect info...
      </p>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        {[64, 32, 85, 55, 48].map((w, i) => (
          <div
            key={i}
            className="grid grid-cols-[120px_1fr] border-b border-slate-200 last:border-0"
          >
            <div className="border-r border-slate-200 bg-slate-50 px-3.5 py-3">
              <div className="h-3 w-14 animate-pulse rounded bg-slate-200" />
            </div>
            <div className="flex items-center px-3.5 py-3">
              <div
                className="h-3 animate-pulse rounded bg-slate-200"
                style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HostConnectInfo({ account }: { account: Account }) {
  const h = account.host;
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-500 uppercase">
          <KeyRound className="size-3.5" />
          Host connect info
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <HostRow label="Host" value={h.host} />
          <HostRow label="Port" value={h.port} />
          <HostRow label="Username" value={h.username} />
          {h.sid && <HostRow label="SID" value={h.sid} />}
          {!h.certificates && <HostRow label="Password" value={h.password} secret />}
          <HostRow label="Expire time" value={h.expires} copyable={false} />
        </div>
      </div>
      {h.certificates && <CertificateDownloads account={account} />}
    </div>
  );
}

const DURATIONS = ["1 Hour", "8 Hours", "24 Hours", "Life Time"];

function RadioOption({
  label,
  description,
  checked,
  onSelect,
}: {
  label: string;
  description: string;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label
      className={`flex w-full cursor-pointer items-start gap-3 rounded-lg border-[0.8px] border-solid px-3 py-2.5 transition ${
        checked
          ? "border-[#615fff] bg-[rgba(238,242,255,0.6)]"
          : "border-[#e2e8f0] hover:bg-slate-50"
      }`}
    >
      <input
        type="radio"
        name="connect-option"
        checked={checked}
        onChange={onSelect}
        className="peer sr-only"
      />
      <span className="flex shrink-0 rounded-full pt-0.5 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-300">
        <span
          className={`grid size-4 place-items-center rounded-full border bg-white ${
            checked ? "border-[#4f39f6]" : "border-[#767676]"
          }`}
        >
          {checked && (
            <img alt="" src={`${import.meta.env.BASE_URL}assets/ac550.svg`} width={10} height={10} className="block" />
          )}
        </span>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[13px] leading-[19.5px] font-medium text-[#0f172b]">
          {label}
        </span>
        <span className="text-[12px] leading-4 font-normal text-[#62748e]">
          {description}
        </span>
      </span>
    </label>
  );
}

function ConnectDialog({ onClose }: { onClose: () => void }) {
  const [method, setMethod] = useState<Method>("web");
  const [moreOpen, setMoreOpen] = useState(false);
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const appOptions = APP_OPTIONS[account.rdsKind ?? "session"];
  const [appChoice, setAppOption] = useState<AppOption>(appOptions[0].id);
  const appOption = appOptions.some((o) => o.id === appChoice) ? appChoice : appOptions[0].id;
  const appLabel = appOptions.find((o) => o.id === appOption)?.label;
  const rdsOptions = RDS_OPTIONS[account.rdsKind ?? "session"];
  const [rdsChoice, setRdsOption] = useState<RdsOption>(rdsOptions[0].id);
  // Fall back to the account's first option when switching between account kinds.
  const rdsOption = rdsOptions.some((o) => o.id === rdsChoice) ? rdsChoice : rdsOptions[0].id;
  const [duration, setDuration] = useState("Life Time");
  const [accountOpen, setAccountOpen] = useState(false);
  const [durationOpen, setDurationOpen] = useState(false);
  const [remember, setRemember] = useState(true);
  const [status, setStatus] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const hostLoading = !account.hasMethods && loadedFor !== account.id;

  // Simulate fetching credentials each time an account without connect methods is selected.
  useEffect(() => {
    if (account.hasMethods) {
      setLoadedFor(null);
      return;
    }
    const t = setTimeout(() => setLoadedFor(account.id), 1200);
    return () => clearTimeout(t);
  }, [account]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (moreOpen) setMoreOpen(false);
      else onClose();
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAccountOpen(false);
        setDurationOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [onClose, moreOpen]);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 2600);
    return () => clearTimeout(t);
  }, [status]);

  const tabs: { id: Method; label: string; icon: React.ReactNode }[] = [
    { id: "web", label: "Web", icon:<Monitor className="size-4" /> },
    { id: "application", label: "Application", icon: <AppWindow className="size-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-100 p-3 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-title"
        className="flex max-h-full w-full max-w-[600px] animate-[dialog-in_220ms_ease-out] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start gap-3 border-b border-slate-200 px-4 pt-5 pb-4 sm:gap-4 sm:px-6 sm:pt-6 sm:pb-5">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200">
            <Server className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="connect-title" className="text-base font-semibold text-slate-900">
              Connect to resource
            </h2>
            <p className="mt-0.5 truncate font-mono text-xs text-slate-500">{RESOURCE}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </div>

        <div
          ref={ref}
          className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6"
        >
          {/* Account */}
          <section>
            <label className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              System account
            </label>
            <div className="mt-2 flex rounded-xl border border-slate-200 bg-white focus-within:border-indigo-500">
              <div className="relative flex-1">
                <button
                  onClick={() => {
                    setAccountOpen((o) => !o);
                    setDurationOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left"
                >
                  <span className="grid size-7 place-items-center rounded-md bg-slate-100 text-[11px] font-semibold text-slate-600 uppercase">
                    {account.user.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[13px] text-slate-900">
                      {account.label}
                    </span>
                    <span className="block text-[11px] text-slate-500">{account.user}</span>
                  </span>
                  <ChevronDown className="size-4 text-slate-500" />
                </button>
                {accountOpen && (
                  <ul className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                    {ACCOUNTS.map((a) => (
                      <li key={a.id}>
                        <button
                          onClick={() => {
                            setAccount(a);
                            setAccountOpen(false);
                          }}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-mono text-[13px] text-slate-900">
                              {a.label}
                            </span>
                            <span className="block text-[11px] text-slate-500">{a.user}</span>
                          </span>
                          {a.id === account.id && <Check className="size-4 text-indigo-600" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="relative border-l border-slate-200">
                <button
                  onClick={() => {
                    setDurationOpen((o) => !o);
                    setAccountOpen(false);
                  }}
                  className="flex h-full items-center gap-2 px-3.5 text-[13px] text-slate-700"
                >
                  <Clock className="size-3.5 text-slate-500" />
                  {duration}
                  <ChevronDown className="size-4 text-slate-500" />
                </button>
                {durationOpen && (
                  <ul className="absolute right-0 top-full z-10 mt-2 w-40 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                    {DURATIONS.map((d) => (
                      <li key={d}>
                        <button
                          onClick={() => {
                            setDuration(d);
                            setDurationOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
                        >
                          {d}
                          {d === duration && <Check className="size-4 text-indigo-600" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Method */}
          {account.hasMethods ? (
            <section>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium tracking-wide text-slate-500 uppercase">
                  Connect method
                </label>
                <div className="group relative">
                  <button
                    onClick={() => setMoreOpen(true)}
                    aria-haspopup="dialog"
                    aria-describedby="host-info-tip"
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-indigo-600 transition hover:bg-indigo-50"
                  >
                    <Info className="size-4" />
                    Host connect info
                  </button>
                  <span
                    id="host-info-tip"
                    role="tooltip"
                    className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 w-max max-w-[220px] translate-y-1 rounded-md bg-slate-900 px-2.5 py-1.5 text-[11px] leading-snug text-white opacity-0 shadow-lg transition group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
                  >
                    View host, port and credentials for this account
                    <span className="absolute top-full right-4 size-2 -translate-y-1 rotate-45 bg-slate-900" />
                  </span>
                </div>
              </div>
              <div
                role="tablist"
                className="mt-2 flex w-fit rounded-xl border border-slate-200 bg-slate-100 p-1"
              >
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={method === t.id}
                    onClick={() => setMethod(t.id)}
                    className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-[13px] font-medium transition ${
                      method === t.id
                        ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t.icon}
                    {t.label}
                  </button>
                ))}
              </div>

              <div role="radiogroup" className="flex flex-col gap-2 pt-3">
                {method === "web" ? (
                  rdsOptions.map((o) => (
                    <RadioOption
                      key={o.id}
                      label={o.label}
                      description={o.description}
                      checked={rdsOption === o.id}
                      onSelect={() => setRdsOption(o.id)}
                    />
                  ))
                ) : (
                  appOptions.map((o) => (
                    <RadioOption
                      key={o.id}
                      label={o.label}
                      description={o.description}
                      checked={appOption === o.id}
                      onSelect={() => setAppOption(o.id)}
                    />
                  ))
                )}
              </div>
            </section>
          ) : (
            <section>
              {hostLoading ? <HostConnectInfoSkeleton /> : <HostConnectInfo account={account} />}
            </section>
          )}

          {/* Web accounts can also be opened from a native client with a downloaded .rdp file. */}
          {account.rdsKind === "web" && method === "web" && (
            <section>
              <label className="block text-xs font-medium tracking-wide text-slate-500 uppercase">RDP file</label>
              <div className="mt-2 flex items-center gap-3 rounded-lg border-[0.8px] border-solid border-[#e2e8f0] px-3 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                  <FileDown className="size-4" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[13px] leading-[19.5px] font-medium text-[#0f172b]">Download RDP File</span>
                  <span className="text-[12px] leading-4 text-[#62748e]">
                    Save an .rdp file to connect with your native client.
                  </span>
                </span>
                <button
                  onClick={() => {
                    downloadRdp(account);
                    setStatus("Downloaded RDP file");
                  }}
                  aria-label="Download RDP file"
                  title="Download RDP file"
                  className="grid size-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <Download className="size-4" />
                </button>
              </div>
            </section>
          )}

          <p className="flex items-center gap-2 text-[11px] text-slate-500">
            <Lock className="size-3" />
            This session is recorded and audited per your organization's access policy.
          </p>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
          <label className="mr-auto flex w-full cursor-pointer items-center gap-2.5 text-[13px] text-slate-700 sm:w-auto">
            <button
              role="switch"
              aria-checked={remember}
              onClick={() => setRemember((r) => !r)}
              className={`relative h-5 w-9 rounded-full transition ${remember ? "bg-indigo-500" : "bg-slate-300"}`}
            >
              <span
                className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${remember ? "left-[18px]" : "left-0.5"}`}
              />
            </button>
            Remember my preference
          </label>

          <button
            onClick={onClose}
            className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Cancel
          </button>

          {account.hasMethods && (
            <button
              onClick={() => {
                const label = rdsOptions.find((o) => o.id === rdsOption)?.label;
                setStatus(
                  method === "web"
                    ? rdsOption === "web"
                      ? "Opening RDS session in your browser..."
                      : `Launching RDS ${label} session...`
                    : appOption === "xecure"
                      ? "Launching Xecure Access..."
                      : `Opening ${appLabel}...`,
                );
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700"
            >
              Connect
              <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      </div>

      {moreOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/30 p-3 backdrop-blur-[2px] sm:p-6"
          onMouseDown={(e) => e.target === e.currentTarget && setMoreOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="host-info-title"
            className="flex max-h-full w-full max-w-[560px] animate-[dialog-in_180ms_ease-out] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20"
          >
            <div className="flex shrink-0 items-start gap-3 border-b border-slate-200 px-4 pt-5 pb-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <h3 id="host-info-title" className="text-base font-semibold text-slate-900">
                  Host connect info
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  Credentials for <span className="font-mono">{account.user}</span>
                </p>
              </div>
              <button
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
              <HostConnectInfo account={account} />
            </div>
            <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
              <button
                onClick={() => setMoreOpen(false)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}

      {status && (
        <div className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-[13px] text-white shadow-xl">
          <Check className="size-4 text-emerald-400" />
          {status}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [key, setKey] = useState(0);
  // Standalone dialog: closing simply resets it.
  return <ConnectDialog key={key} onClose={() => setKey((k) => k + 1)} />;
}
