#!/usr/bin/env python3
"""Add Zensical stock captions (centers images; shows alt as caption).

Zensical has no align=center. Use pymdownx.blocks.caption after images:
  ![Alt text](image.png)
  /// caption
  Alt text
  ///
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"

IMG_LINE = re.compile(
    r"^(?P<indent>[ \t]*)"
    r"(?:\[(?P<link_bang>!\[)|!\[)"
    r"(?P<alt>[^\]]*)\]\((?P<src>[^)]+)\)"
    r"(?P<img_attrs>\{[^}]*\})?"
    r"(?(link_bang)\]\((?P<link_href>[^)]+)\)(?P<link_attrs>\{[^}]*\})?)"
    r"[ \t]*$"
)


def already_captioned(lines: list[str], idx: int) -> bool:
    j = idx + 1
    while j < len(lines) and lines[j].strip() == "":
        j += 1
    return j < len(lines) and lines[j].strip().startswith("/// caption")


def in_figure_context(lines: list[str], idx: int) -> bool:
    for k in range(max(0, idx - 5), idx):
        if "<figure" in lines[k]:
            return True
    return False


def caption_text(alt: str) -> str:
    text = alt.replace("<br>", " ").replace("<br/>", " ").replace("<br />", " ")
    text = re.sub(r"<[^>]+>", "", text)
    return re.sub(r"\s+", " ", text).strip()


def process_file(path: Path) -> bool:
    original = path.read_text(encoding="utf-8")
    lines = original.splitlines()
    out: list[str] = []
    changed = False
    i = 0
    while i < len(lines):
        bare = lines[i]
        match = IMG_LINE.match(bare)
        if (
            match
            and not already_captioned(lines, i)
            and not in_figure_context(lines, i)
        ):
            indent = match.group("indent") or ""
            cap = caption_text(match.group("alt") or "")
            out.append(bare)
            out.append(f"{indent}/// caption")
            if cap:
                out.append(f"{indent}{cap}")
            out.append(f"{indent}///")
            changed = True
            i += 1
            continue
        out.append(bare)
        i += 1

    if not changed:
        return False

    ending = "\n" if original.endswith("\n") else ""
    path.write_text("\n".join(out) + ending, encoding="utf-8")
    return True


def main() -> int:
    updated = 0
    for path in sorted(DOCS.rglob("*.md")):
        if process_file(path):
            print(f"updated: {path.relative_to(ROOT)}")
            updated += 1
    print(f"done: {updated} file(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
