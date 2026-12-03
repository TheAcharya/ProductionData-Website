#!/usr/bin/env python3
"""Convert ReType Markdown syntax to stock Zensical / Material Markdown.

Run via the ephemeral toolchain:
  ./scripts/local-zensical.sh --convert
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"

ADMONITION_TYPES = {
    "info": "info",
    "warning": "warning",
    "danger": "danger",
    "error": "danger",
    "success": "success",
    "tip": "tip",
    "note": "note",
    "question": "question",
}


def convert_frontmatter(text: str) -> str:
    if not text.startswith("---\n"):
        return text
    end = text.find("\n---\n", 4)
    if end == -1:
        return text
    raw = text[4:end]
    body = text[end + 5 :]
    meta: dict[str, str] = {}
    for line in raw.splitlines():
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        meta[key.strip()] = value.strip().strip('"').strip("'")

    title = meta.get("label") or meta.get("title")
    description = meta.get("description")
    keep: list[str] = []
    if title:
        keep.append(f'title: "{title}"')
    if description:
        keep.append(f'description: "{description}"')
    if not keep:
        return body.lstrip("\n")
    return "---\n" + "\n".join(keep) + "\n---\n" + body


def indent_block(content: str, spaces: int = 4) -> str:
    pad = " " * spaces
    lines = content.splitlines()
    if not lines:
        return pad
    return "\n".join(pad + line if line.strip() else "" for line in lines)


def convert_admonitions(text: str) -> str:
    pattern = re.compile(
        r"^!!!([a-zA-Z]+)(?:\s+([^\n]+))?\n(.*?)(?:^!!!\s*$)",
        re.MULTILINE | re.DOTALL,
    )

    def repl(match: re.Match[str]) -> str:
        kind = match.group(1).lower()
        title = (match.group(2) or "").strip()
        body = match.group(3).rstrip()
        mapped = ADMONITION_TYPES.get(kind, kind)
        header = f'!!! {mapped} "{title}"' if title else f"!!! {mapped}"
        return header + "\n" + indent_block(body) + "\n"

    return pattern.sub(repl, text)


def convert_tabs(text: str) -> str:
    """Convert ReType ==- / +++ tab blocks to pymdownx.tabbed (=== \"Title\")."""
    lines = text.splitlines(keepends=True)
    out: list[str] = []
    i = 0

    def consume(marker: str) -> bool:
        nonlocal i
        # marker is "==-" or "+++"
        start = re.compile(rf"^{re.escape(marker)}\s+")
        bare = re.compile(rf"^{re.escape(marker)}\s*$")
        if not start.match(lines[i]):
            return False
        tabs: list[tuple[str, list[str]]] = []
        while i < len(lines) and start.match(lines[i]):
            title = re.sub(rf"^{re.escape(marker)}\s+", "", lines[i]).rstrip("\n")
            i += 1
            body_lines: list[str] = []
            while i < len(lines) and not bare.match(lines[i]) and not start.match(lines[i]):
                body_lines.append(lines[i])
                i += 1
            tabs.append((title, body_lines))
        if i < len(lines) and bare.match(lines[i]):
            i += 1
        for title, body_lines in tabs:
            out.append(f'=== "{title}"\n')
            body = "".join(body_lines).rstrip("\n")
            out.append(indent_block(body) + "\n")
            out.append("\n")
        return True

    while i < len(lines):
        if consume("==-") or consume("+++"):
            continue
        out.append(lines[i])
        i += 1
    return "".join(out)


def youtube_id(url: str) -> str | None:
    m = re.search(r"(?:v=|youtu\.be/|embed/)([A-Za-z0-9_-]{6,})", url)
    return m.group(1) if m else None


def convert_embeds(text: str) -> str:
    def repl(match: re.Match[str]) -> str:
        url = match.group(1).strip()
        vid = youtube_id(url)
        if not vid:
            return f"[Watch video]({url})"
        return (
            f'<div class="video-wrapper" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;">\n'
            f'  <iframe src="https://www.youtube.com/embed/{vid}" '
            f'title="YouTube video" frameborder="0" allowfullscreen '
            f'style="position:absolute;top:0;left:0;width:100%;height:100%;"></iframe>\n'
            f"</div>\n"
        )

    return re.sub(r"^\[!embed\]\(([^)]+)\)\s*$", repl, text, flags=re.MULTILINE)


def convert_badges(text: str) -> str:
    return re.sub(r'\[!badge\s+text="([^"]+)"\]', r"**(\1)**", text)


def convert_icons(text: str) -> str:
    # Drop ReType icon shortcodes; keep link text.
    text = re.sub(r":icon-[a-z0-9-]+:\s*", "", text)
    return text


def convert_file(path: Path) -> bool:
    original = path.read_text(encoding="utf-8")
    text = original
    text = convert_frontmatter(text)
    text = convert_admonitions(text)
    text = convert_tabs(text)
    text = convert_embeds(text)
    text = convert_badges(text)
    text = convert_icons(text)
    if text != original:
        path.write_text(text, encoding="utf-8")
        return True
    return False


def main() -> int:
    changed = 0
    for path in sorted(DOCS.rglob("*.md")):
        if convert_file(path):
            print(f"converted: {path.relative_to(ROOT)}")
            changed += 1
    print(f"done: {changed} file(s) updated")
    return 0


if __name__ == "__main__":
    sys.exit(main())
