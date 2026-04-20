#!/usr/bin/env python3
"""
Copy root MobileApp/*.html into MobileApp/v2/ with:
- ../ paths for non-.html static assets (css, js, manifest, webmanifest, assets/)
- ./ kept for same-folder .html navigation
- Injected mobile-app-v2.css as last stylesheet before </head>
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
V2 = ROOT / "v2"
V2_CSS = '    <link rel="stylesheet" href="../mobile-app-v2.css" />'

# (href|src)="./path" — if path ends with .html, keep ./ else use ../


def rewrite_attr_paths(html: str) -> str:
    def repl(m: re.Match[str]) -> str:
        attr, path = m.group(1), m.group(2)
        if path.endswith(".html"):
            return f'{attr}="./{path}"'
        return f'{attr}="../{path}"'

    return re.sub(r'(href|src)="\./([^"]+)"', repl, html)


def rewrite_bare_assets(html: str) -> str:
    """use href="assets/... and rare href="assets/ without ./"""
    html = re.sub(r'(\bhref)="assets/', r'\1="../assets/', html)
    html = re.sub(r'(\bhref)="manifest\.webmanifest"', r'\1="../manifest.webmanifest"', html)
    return html


def inject_v2_css(html: str) -> str:
    if "mobile-app-v2.css" in html:
        return html
    # Last stylesheet layer before </head>
    return re.sub(r"(\n)(\s*)</head>", rf"\1{V2_CSS}\1\2</head>", html, count=1, flags=re.IGNORECASE)


def main() -> None:
    V2.mkdir(exist_ok=True)
    for path in sorted(ROOT.glob("*.html")):
        text = path.read_text(encoding="utf-8")
        text = rewrite_attr_paths(text)
        text = rewrite_bare_assets(text)
        text = inject_v2_css(text)
        out = V2 / path.name
        out.write_text(text, encoding="utf-8")
        print(out.relative_to(ROOT))


if __name__ == "__main__":
    main()
