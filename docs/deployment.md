# Deployment

This app is a static Vite build. Deploy it to Cloudflare with Workers Builds or Cloudflare Pages.

## Workers Builds (recommended)

Connect the GitHub repository under **Workers & Pages → Create application → Import a repository**, then configure:

```txt
Build command: pnpm build
Deploy command: npx wrangler deploy
```

`wrangler.toml` points Wrangler at the Vite output:

```toml
name = "brew-memo"
compatibility_date = "2026-06-18"

[assets]
directory = "./dist"
not_found_handling = "single-page-application"
```

`public/_headers` is copied by Vite into `dist/_headers` and applied at deploy time.

## Cloudflare Pages (Git integration)

If you use a **Pages** project instead of Workers Builds:

```txt
Framework preset: Vite
Build command: pnpm build
Build output directory: dist
Deploy command: (leave empty)
```

Do not run `wrangler deploy` on a Pages project. Pages uploads `dist` automatically after the build.

## Local check

```sh
pnpm build
npx wrangler deploy --dry-run
```
