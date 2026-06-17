# Deployment

This app is a static Vite build. Deploy it to Cloudflare Pages.

## Cloudflare Pages

Use Git integration and configure the project as follows:

```txt
Framework preset: Vite
Build command: pnpm build
Build output directory: dist
```

The repository includes `wrangler.toml` so Cloudflare Pages can read the output directory from source control:

```toml
name = "brew-slider"
pages_build_output_dir = "./dist"
```

`public/_headers` is copied by Vite into `dist/_headers` and applied by Cloudflare Pages at deploy time.

## Local check

```sh
pnpm build
```
