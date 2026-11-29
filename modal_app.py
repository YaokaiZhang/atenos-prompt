"""Deploy the Next.js site in ./web to Modal.

    modal deploy modal_app.py   # permanent URL
    modal serve modal_app.py    # temporary dev URL, live-reloads on file changes

See DEPLOY.md for details.
"""

import os
import subprocess
from pathlib import Path

import modal

WEB_DIR = Path(__file__).parent / "web"
PORT = 3000

# Keep the upload small: never send local build output, dependencies or screenshots.
IGNORE = [
    "**/node_modules",
    "**/.next",
    "shots",
    "*.tsbuildinfo",
    ".env*",
]

# Containers kept running when idle. 0 = scale to zero (cheapest, ~cold start
# on the first request). For a demo, deploy with MODAL_MIN_CONTAINERS=1.
MIN_CONTAINERS = int(os.environ.get("MODAL_MIN_CONTAINERS", "0"))

image = (
    # Official Node 22 image; Modal needs a Python interpreter added to it.
    modal.Image.from_registry("node:22-bookworm-slim", add_python="3.12")
    .env({"NEXT_TELEMETRY_DISABLED": "1"})
    .workdir("/app")
    # Install dependencies first so this layer is cached until the lockfile changes.
    .add_local_file(WEB_DIR / "package.json", "/app/package.json", copy=True)
    .add_local_file(WEB_DIR / "package-lock.json", "/app/package-lock.json", copy=True)
    .run_commands("npm ci")
    # Then copy the source and build the production bundle at image build time.
    .add_local_dir(WEB_DIR, "/app", copy=True, ignore=IGNORE)
    .run_commands("npm run build")
)

app = modal.App("atenos-web", image=image)


@app.function(
    min_containers=MIN_CONTAINERS,
    scaledown_window=15 * 60,  # keep an idle container alive 15 min after the last request
    # The app reads no environment variables today. If it ever needs secrets,
    # create one with `modal secret create atenos-web KEY=...` and add:
    # secrets=[modal.Secret.from_name("atenos-web")],
)
@modal.concurrent(max_inputs=100)  # one Node server handles many requests at once
@modal.web_server(PORT, startup_timeout=60)
def web():
    # Must listen on 0.0.0.0 so Modal's proxy can reach it.
    subprocess.Popen(
        ["npx", "next", "start", "-H", "0.0.0.0", "-p", str(PORT)],
        cwd="/app",
    )
