# Product Settings

Product Settings screen for the PAM admin console, exported from Figma Make.

Tabs: Customer, Resource Settings, Users, Dashboard, Notifications.

## Stack

React 19, Vite 8, Tailwind CSS v4, TypeScript, lucide-react icons.

## Run locally

Requires Node 22+ (see `.mise.toml`). pnpm is the lockfile's package manager; npm also works.

```sh
pnpm install
pnpm dev      # http://localhost:8443
pnpm build    # output in dist/
```

## Layout

- `src/App.tsx` - page header, tabs and save/discard actions
- `src/components/AppShell.tsx` - sidebar and top bar
- `src/components/ui.tsx` - shared UI primitives
- `src/settings/store.tsx` - settings state
- `src/tabs/` - one component per tab
- `.figma/` - Figma Make tooling; keep it committed so the project can be re-imported into Figma Make
