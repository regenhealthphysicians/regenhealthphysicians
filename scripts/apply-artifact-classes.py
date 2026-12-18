#!/usr/bin/env python3
"""Add stable classes from inline style tokens, and rewrite [style*=] CSS to use those classes."""
from __future__ import annotations
import re, sys
from pathlib import Path

# Longer / more specific tokens first when the same property could overlap.
STYLE_TO_CLASS: list[tuple[str, str]] = [
    ("padding: 88px 0px 96px", "art-sec-y-sm"),
    ("padding: 112px 0px", "art-sec-y"),
    ("padding: 120px 0px", "art-sec-y"),
    ("padding: 88px 0px", "art-sec-y"),
    ("padding: 0px 40px", "art-pad-x"),
    ("padding: 12px 40px", "art-pad-x"),
    ("padding: 8px 40px", "art-pad-x"),
    ("padding: 22px 40px", "art-pad-x"),
    ("padding: 16px 40px", "art-pad-x"),
    ("padding: 18px 40px", "art-pad-x"),
    ("padding: 20px 40px", "art-pad-x"),
    ("padding: 24px 40px", "art-pad-x"),
    ("padding: 28px 40px", "art-pad-x"),
    ("padding: 32px 40px", "art-pad-x"),
    ("padding: 36px 40px", "art-pad-x"),
    ("padding: 88px 40px", "art-pad-x"),
    ("padding: 90px 40px", "art-pad-x"),
    ("padding: 96px 40px", "art-pad-x"),
    ("padding: 40px", "art-pad-x"),
    ("background: rgb(5, 6, 8)", "art-bg-dark"),
    ("background:#050608", "art-bg-dark"),
    ("background: rgb(8, 43, 50)", "art-bg-petrol"),
    ("background: rgb(15, 74, 86)", "art-bg-teal"),
    ("background: rgb(247, 245, 239)", "art-bg-ivory"),
    ("background: rgb(255, 255, 255)", "art-bg-white"),
    ("background: rgba(255, 255, 255, 0.09)", "art-nav-active"),
    ("font-size: 84px", "art-type-display"),
    ("font-size: 80px", "art-type-display"),
    ("font-size: 76px", "art-type-display"),
    ("font-size: 72px", "art-type-display"),
    ("font-size: 64px", "art-type-display"),
    ("font-size: 56px", "art-type-display"),
    ("font-size: 30px", "art-fs-30"),
    ("font-size: 28px", "art-fs-28"),
    ("font-size: 26px", "art-fs-26"),
    ("font-size: 24px", "art-fs-24"),
    ("font-size: 20px", "art-fs-20"),
    ("font-size: 18px", "art-fs-18"),
    ("font-size: 16px", "art-fs-16"),
    ("font-size: 15px", "art-fs-15"),
    ("font-size: 14px", "art-fs-14"),
    ("font-size: 13px", "art-fs-13"),
    ("font-size: 12px", "art-fs-12"),
    ("min-height: 640px", "art-min-640"),
    ("min-height: 560px", "art-min-560"),
    ("min-height: 52px", "art-min-52"),
    ("grid-template-columns", "art-grid"),
    ("aspect-ratio: 4 / 5", "art-ratio-45"),
    ("aspect-ratio: 4/5", "art-ratio-45"),
    ("aspect-ratio: 16 / 9", "art-ratio-169"),
    ("aspect-ratio: 16/9", "art-ratio-169"),
    ("gap: 32px 20px", "art-gap-cards"),
    ("left: 16px; right: 16px; bottom: 16px", "art-pin-br"),
    ("border-radius: 999px", "art-pill"),
    ("border-radius: 26px", "art-r26"),
    ("border-radius: 24px", "art-r24"),
    ("border-radius: 22px", "art-r22"),
    ("border-radius: 20px", "art-r20"),
    ("border-radius: 18px", "art-r18"),
    ("border-radius: 16px", "art-r16"),
    ("text-decoration: underline", "art-underline"),
    ("text-underline", "art-underline"),
    ("text-transform: uppercase", "art-caps"),
    ("letter-spacing: 0.2em", "art-track"),
    ("color: rgb(63, 191, 166)", "art-c-jade"),
    ("color: rgb(22, 99, 118)", "art-c-teal"),
    ("color: rgb(30, 140, 132)", "art-c-mint"),
    ("color: rgb(196, 163, 90)", "art-c-gold"),
    ("color: rgb(255, 255, 255)", "art-c-white"),
    ("color: rgba(255, 255, 255, 0.8)", "art-c-w80"),
    ("color: rgba(255, 255, 255, 0.7)", "art-c-w70"),
    ("color: rgba(255, 255, 255, 0.62)", "art-c-w62"),
    ("color: rgba(255, 255, 255, 0.58)", "art-c-w58"),
    ("color: rgba(255, 255, 255", "art-c-wr"),
    ("max-width", "art-maxw"),
    ("inline-flex", "art-inline-flex"),
    ("uppercase", "art-caps"),
    ("position: absolute", "art-abs"),
    ("flex: 0 0 44px", "art-flex-44"),
    ("backdrop-filter", "art-blur"),
    ("inset: 0", "art-inset"),
]

# Broader tokens applied after the specific ones, only if not already implied.
BROAD: list[tuple[str, str]] = [
    ("display: flex", "art-flex"),
    ("flex-wrap", "art-flex-wrap"),
    ("aspect-ratio", "art-ratio"),
    ("999px", "art-pill"),
    ("bottom:", "art-bottom"),
    ("rgb(63, 191, 166)", "art-jade"),
    ("rgb(30, 140, 132)", "art-mint"),
]

TOKEN_CLASS = STYLE_TO_CLASS + BROAD

TAG_RE = re.compile(r"<([a-zA-Z][a-zA-Z0-9:-]*)(\s[^>]*?)?(\s*/)?>", re.S)
STYLE_RE = re.compile(r"""\sstyle\s*=\s*(['"])(.*?)\1""", re.I | re.S)
CLASS_RE = re.compile(r"""\sclass\s*=\s*(['"])(.*?)\1""", re.I | re.S)
ATTR_RE = re.compile(r"""\[style\*=(['"])(.*?)\1\]""")


def classes_for(style: str) -> list[str]:
    found: list[str] = []
    seen: set[str] = set()
    for token, cls in TOKEN_CLASS:
        if token in style and cls not in seen:
            found.append(cls)
            seen.add(cls)
    return found


def patch_tag(m: re.Match) -> str:
    raw = m.group(0)
    if raw.startswith("<style") or raw.startswith("<script") or raw.startswith("<svg"):
        # still allow svg
        pass
    attrs = m.group(2) or ""
    sm = STYLE_RE.search(attrs)
    if not sm:
        return raw
    style = sm.group(2)
    # unescape common entities
    style_plain = style.replace("&quot;", '"').replace("&#39;", "'")
    classes = classes_for(style_plain)
    if not classes:
        return raw
    cm = CLASS_RE.search(attrs)
    if cm:
        existing = cm.group(2).split()
        merged = existing + [c for c in classes if c not in existing]
        new_attrs = attrs[: cm.start()] + f' class="{" ".join(merged)}"' + attrs[cm.end() :]
    else:
        new_attrs = f' class="{" ".join(classes)}"' + attrs
    slash = m.group(3) or ""
    return f"<{m.group(1)}{new_attrs}{slash}>"


def transform_html(html: str) -> str:
    return TAG_RE.sub(patch_tag, html)


def selector_for_token(token: str) -> str:
    for t, cls in TOKEN_CLASS:
        if t == token:
            return "." + cls
    return ""


def transform_css(css: str) -> str:
    def repl(m: re.Match) -> str:
        token = m.group(2)
        cls = selector_for_token(token)
        if not cls:
            # try leftover
            return m.group(0)
        return cls

    # Repeat because chained [style*=][style*=] need multiple passes? sub does all.
    new, n = ATTR_RE.subn(repl, css)
    return new, n


def main():
    root = Path("/workspace/motion-preview/site")
    pages = list((root / "content/pages").glob("*.html"))
    changed_html = 0
    for p in pages:
        src = p.read_text()
        out = transform_html(src)
        if out != src:
            p.write_text(out)
            changed_html += 1
            print(f"html {p.name}: {src.count('class=')} -> {out.count('class=')} class attrs")
        else:
            # still report
            print(f"html {p.name}: no change")
    css_files = [root / "app/globals.css", root / "app/mobile-polish.css", root / "app/motion.css"]
    leftover = 0
    for p in css_files:
        src = p.read_text()
        out, n = transform_css(src)
        p.write_text(out)
        left = out.count("[style*=")
        leftover += left
        print(f"css {p.name}: replaced {n} selectors, leftover {left}")
        if left:
            for i, line in enumerate(out.splitlines(), 1):
                if "[style*=" in line:
                    print(f"  L{i}: {line.strip()[:160]}")
    print("pages updated", changed_html, "leftover selectors", leftover)


if __name__ == "__main__":
    main()
