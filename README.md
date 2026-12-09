# design_PAM

PAM console screens exported from Figma Make, published together as one site with a tab for each screen.

| Folder | Screen | Path on the site |
| --- | --- | --- |
| [`product-settings/`](product-settings/) | Product Settings: Customer, Resource Settings, Users, Dashboard and Notifications tabs | `/product-settings/` |
| [`rds-access/`](rds-access/) | RDS "Connect to resource" dialog: web sign-in, RDP and application connect methods | `/rds-access/` |
| [`password-templates/`](password-templates/) | System Users › Password Templates: template list, and an add view with pre-configured (tagged Cloud/Network) or custom templates | `/password-templates/` |

The site's home page ([`shell/index.html`](shell/index.html)) shows a tab bar and loads the selected screen below it. `/#rds-access` opens straight on the RDS tab.

## Work on one app

Each folder is a standalone React + Vite + Tailwind app. Requires Node 22+. From the app's folder:

```sh
npm install
npm run dev       # http://localhost:8443
```

Both apps use port 8443, so run one at a time.

## Build the whole site

From the repository root:

```sh
npm run build     # builds both apps into dist/<app>/ and adds the tab page
npm run preview   # serves dist/ locally
```

## Deploy on Vercel

`vercel.json` holds the settings, so nothing needs filling in: on vercel.com choose **Add New → Project**, import this repository and click **Deploy**. Every push to `main` redeploys.

## Adding another screen

1. Put the Figma Make export in a new folder.
2. Add the folder name to `apps` in [`scripts/build.mjs`](scripts/build.mjs) and to `apps` and the tab links in [`shell/index.html`](shell/index.html).
3. In the app, reference files in `public/` with `` `${import.meta.env.BASE_URL}...` `` rather than a leading `/`, so they load under the app's path.

## Figma Make

Each folder keeps its own `.figma/` tooling. Figma Make expects that folder at the repository root, so to re-import an app into Figma Make, use a copy of that app's folder at the root of a repository.
