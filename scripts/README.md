# Local Zensical toolchain

Ephemeral preview/build for this docs site. Nothing is installed system-wide.

## Prerequisites

- macOS
- `curl` and `tar` only (no system Python, Homebrew Python, or Docker required)

## Quick start

```bash
# From the repository root
./scripts/local-zensical.sh --serve
```

This will:

1. Download standalone CPython into `.build/python/`
2. Create `.build/venv/` and install the latest `zensical` from `requirements-zensical.txt`
3. Serve the site (default `http://127.0.0.1:8000`)

## Commands

```bash
./scripts/local-zensical.sh            # static build → site/
./scripts/local-zensical.sh --serve    # live preview
./scripts/local-zensical.sh --convert  # ReType Markdown → Zensical/Material
./scripts/local-zensical.sh --clean    # remove .build/ and site/
```

## Layout

```text
.build/           # gitignored ephemeral Python + venv
site/             # gitignored build output
zensical.toml     # stock Zensical config
docs/             # Markdown source (shared with legacy ReType until cutover)
```

## CI alignment

GitHub Actions uses `actions/setup-python` with `requirements-zensical.txt` (latest Zensical) and publishes `site/` to the `zensical` branch.
