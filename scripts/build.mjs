// Builds every app into dist/<app>/ and adds the tab page at dist/index.html.
// Used by Vercel (see vercel.json) and by `npm run build` locally.
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const apps = ["product-settings", "rds-access", "password-templates"];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const app of apps) {
  const cwd = path.join(root, app);
  const run = (cmd, env = {}) =>
    execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });

  console.log(`\n== ${app}`);
  run("npm install --no-audit --no-fund --no-package-lock");
  // The apps' vite.config.ts uses FIGMA_PUBLIC_URL as the base path.
  run(`npx vite build --outDir "${path.join(dist, app)}" --emptyOutDir`, {
    FIGMA_PUBLIC_URL: `/${app}`,
  });
}

cpSync(path.join(root, "shell"), dist, { recursive: true });
console.log("\nBuilt dist/ with", apps.join(", "));
