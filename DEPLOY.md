# Deploying to Modal

The site in `web/` deploys to [Modal](https://modal.com) with one command. `modal_app.py` builds a Node 22 image, runs `npm ci` and `npm run build` in it, then serves the result with `next start`.

The app needs no environment variables or API keys, so you don't need to create any Modal Secret.

## One-time setup

```bash
pip install modal
modal setup        # opens a browser to log in and saves a token
```

## Deploy

From the repo root:

```bash
modal deploy modal_app.py
```

The first build takes a few minutes. Later builds are faster because `npm ci` is cached until `package-lock.json` changes. When it finishes, the CLI prints a URL like:

```
https://<your-workspace>--atenos-web-web.modal.run
```

The same URL is on the Modal dashboard under **Apps > atenos-web**. It stays the same across redeploys.

## Redeploy after changes

Run `modal deploy modal_app.py` again. Modal rebuilds the image with the new code and switches traffic over with no downtime.

## Live dev URL

```bash
modal serve modal_app.py
```

This gives a temporary `...-dev.modal.run` URL. It rebuilds when files change and goes away when you press Ctrl+C.

## Keep it warm (demo day)

By default the app scales to zero when idle. The first visit after a quiet spell then waits for a cold start, usually a few seconds. To keep one container running at all times:

```bash
MODAL_MIN_CONTAINERS=1 modal deploy modal_app.py
```

An always-on container costs money. Run plain `modal deploy modal_app.py` again after the demo to go back to scaling to zero.

## Stop it

```bash
modal app stop atenos-web
```

## Troubleshooting

- **`modal: command not found` or auth errors:** run `pip install modal`, then `modal setup`. Check with `modal profile current`.
- **Build fails at `npm run build`:** run `cd web && npm ci && npm run build` locally. The image runs the same steps, so the local error is the one to fix.
- **"Web server failed to start" / timeout:** check the logs with `modal app logs atenos-web`. The server has 60 s to start (`startup_timeout` in `modal_app.py`).
- **Upload is slow:** `node_modules`, `.next`, `shots/` and `*.tsbuildinfo` are excluded by `IGNORE` in `modal_app.py`. Add any new large local folders there.
- **Adding secrets later:** run `modal secret create atenos-web KEY=value`, then uncomment the `secrets=[...]` line in `modal_app.py`. Never put keys in the file itself.
