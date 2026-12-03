# RDS Access

RDS access screen for the PAM console, exported from Figma Make.

Lets a business user connect to a remote resource through a web-based sign-in or a downloadable RDP file, or connect with an application (DBeaver, pgAdmin) using the shown host credentials.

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

- `src/App.tsx` - the whole screen: accounts, connect methods and credentials
- `src/index.css` - Tailwind import and global styles
- `.figma/` - Figma Make tooling; keep it committed so the project can be re-imported into Figma Make
