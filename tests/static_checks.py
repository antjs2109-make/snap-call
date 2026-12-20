#!/usr/bin/env python3
"""
SNAP CALL — static integrity, offline and secrets/PII audit.

Runs with the Python standard library only (Node.js is used when available for
`node --check` syntax validation).

    python3 tests/static_checks.py
"""
from __future__ import annotations

import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]

checks: list[tuple[str, bool, str]] = []


def check(label: str, ok: bool, detail: str = "") -> bool:
    checks.append((label, ok, detail))
    print(f"{'PASS' if ok else 'FAIL'}  {label}{(' — ' + detail) if detail else ''}")
    return ok


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def text_files() -> list[pathlib.Path]:
    out = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        if any(part in {".git", "__pycache__"} for part in p.parts):
            continue
        if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".gif", ".ttf", ".otf", ".woff", ".woff2", ".ico"}:
            continue
        out.append(p)
    return out


def find_node() -> str | None:
    node = shutil.which("node")
    if node:
        return node
    for cand in (
        "/workspace/.tools/node-v22.14.0-linux-x64/bin/node",
        "/workspace/.tools/node/bin/node",
    ):
        if pathlib.Path(cand).exists():
            return cand
    return None


def main() -> int:
    # ---------------------------------------------------------- required files
    required = [
        "index.html", "css/style.css", "js/main.js", "js/config.js",
        "js/game/scoring.js", "js/game/session.js", "js/game/rng.js",
        "js/render/map.js", "js/render/renderer.js", "js/audio/sfx.js",
        "js/store/leaderboard.js", "js/store/settings.js", "js/ui/views.js",
        "tests/unit.test.mjs", "tests/playloop_test.py", "tests/static_checks.py",
        "tests/run_all.py", "README.md", "AI_SHOWCASE.md", "docs/SUBMISSION.md",
        "LICENSE", "fonts/LICENSE-OFL.txt",
    ]
    missing = [f for f in required if not (ROOT / f).exists()]
    check("all required project files exist", not missing, f"missing: {missing}" if missing else f"{len(required)} files")

    # ------------------------------------------------------------ UTF-8 reading
    bad_utf8 = []
    for p in text_files():
        try:
            p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            bad_utf8.append(str(p.relative_to(ROOT)))
    check("every text file is valid UTF-8", not bad_utf8, str(bad_utf8))
    check("text files contain no NUL bytes",
          not any("\x00" in p.read_text(encoding="utf-8", errors="ignore") for p in text_files()))

    # -------------------------------------------------------------- JS syntax
    node = find_node()
    js_files = sorted((ROOT / "js").rglob("*.js"))
    if node:
        syntax_fail = []
        for jf in js_files:
            r = subprocess.run([node, "--check", str(jf)], capture_output=True, text=True)
            if r.returncode != 0:
                syntax_fail.append(f"{jf.relative_to(ROOT)}: {r.stderr.strip()[:200]}")
        check("node --check passes for every JS module", not syntax_fail,
              "; ".join(syntax_fail) if syntax_fail else f"{len(js_files)} modules")
    else:
        check("node --check passes for every JS module", False, "node binary not found")

    # --------------------------------------------- HTML ids ↔ main.js lookups
    html = read("index.html")
    html_ids = set(re.findall(r'id="([^"]+)"', html))
    main_js = read("js/main.js")
    looked_up = set(re.findall(r'\$\("([^"]+)"\)', main_js))
    missing_ids = sorted(looked_up - html_ids)
    check("every id main.js looks up exists in index.html", not missing_ids,
          f"missing: {missing_ids}" if missing_ids else f"{len(looked_up)} ids")

    # ------------------------------------------------------ ES imports resolve
    unresolved = []
    import_count = 0
    for jf in js_files:
        for spec in re.findall(r'from\s+"(\.[^"]+)"', jf.read_text(encoding="utf-8")):
            import_count += 1
            target = (jf.parent / spec).resolve()
            if not target.exists():
                unresolved.append(f"{jf.relative_to(ROOT)} → {spec}")
    check("every relative ES import resolves to a file", not unresolved,
          "; ".join(unresolved) if unresolved else f"{import_count} imports")

    # ------------------------------------------------------- CSS url() assets
    css = read("css/style.css")
    css_urls = re.findall(r'url\("([^"]+)"\)', css)
    missing_css = [u for u in css_urls if not (ROOT / "css" / u).exists()]
    check("every CSS url() asset is bundled locally", not missing_css,
          f"missing: {missing_css}" if missing_css else f"{len(css_urls)} assets")

    # --------------------------------------------------- zero external runtime
    runtime = [ROOT / "index.html", ROOT / "css/style.css"] + js_files
    external = []
    allowed = ("http://www.w3.org/", "https://www.w3.org/")
    for f in runtime:
        for m in re.finditer(r'https?://[^\s"\')>]+', f.read_text(encoding="utf-8")):
            url = m.group(0)
            if not url.startswith(allowed):
                external.append(f"{f.relative_to(ROOT)}: {url}")
    check("no external URL in runtime HTML/CSS/JS (only the SVG XML namespace)",
          not external, "; ".join(external) if external else "0 external URLs")

    src_tags = re.findall(r'<script[^>]+src="([^"]+)"', html) + re.findall(r'<link[^>]+href="([^"]+)"', html)
    remote_tags = [t for t in src_tags if t.startswith(("http://", "https://", "//"))]
    check("no CDN / remote script or stylesheet tags", not remote_tags, str(remote_tags))

    # ------------------------------------------------------- no dynamic code
    dynamic = []
    for jf in js_files:
        src = jf.read_text(encoding="utf-8")
        if re.search(r'\beval\s*\(', src) or re.search(r'new\s+Function\s*\(', src) or "innerHTML" in src:
            dynamic.append(str(jf.relative_to(ROOT)))
    check("no eval / new Function / innerHTML in app code", not dynamic, str(dynamic))

    # ------------------------------------------------------- secrets and PII
    patterns = {
        "email": r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        "KR phone": r"(?:\+?82|0)1[0-9][ .-]?\d{3,4}[ .-]?\d{4}",
        "resident number": r"\b\d{6}[ -]?[1-4]\d{6}\b",
        "API key (sk-)": r"\bsk-[A-Za-z0-9_-]{16,}",
        "GitHub token": r"\bgh[pousr]_[A-Za-z0-9]{20,}",
        "AWS key": r"\bAKIA[0-9A-Z]{16}\b",
        "Google key": r"\bAIza[0-9A-Za-z_-]{30,}",
        "Slack token": r"\bxox[baprs]-[A-Za-z0-9-]{10,}",
        "private key block": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
        "bearer token": r"Bearer\s+[A-Za-z0-9._-]{20,}",
        "home path": r"(?:/Users/[A-Za-z0-9_.-]+|/home/[a-z0-9_.-]+|[A-Za-z]:\\Users\\[A-Za-z0-9_.-]+)",
        "password assignment": r"(?:password|passwd|api[_-]?key|secret|token)\s*[:=]\s*['\"][^'\"]{6,}['\"]",
    }
    hits: list[str] = []
    for p in text_files():
        src = p.read_text(encoding="utf-8")
        for name, pat in patterns.items():
            for m in re.finditer(pat, src, flags=re.IGNORECASE):
                snippet = m.group(0).replace("\n", " ")[:60]
                hits.append(f"{p.relative_to(ROOT)} [{name}] {snippet}")
    check("secrets / personal data scan: 0 hits", not hits, "; ".join(hits[:5]) if hits else
          f"{len(patterns)} patterns × {len(text_files())} files")

    # ------------------------------------------------------------- LICENSE MIT
    lic = read("LICENSE")
    check("LICENSE is an MIT license at the repository root",
          "MIT License" in lic and "Permission is hereby granted" in lic)
    check("fonts license bundled (SIL OFL)", "SIL Open Font License" in read("fonts/LICENSE-OFL.txt"))

    # ----------------------------------------------------------- README top 3
    readme_top = "\n".join(read("README.md").splitlines()[:12])
    check("README has the run command at the top",
          "python3 -m http.server 8080" in readme_top, "top 12 lines")
    check("README has the one-command verification at the top",
          "python3 tests/run_all.py" in readme_top, "top 12 lines")

    # ------------------------------------------------------ docs completeness
    sub = read("docs/SUBMISSION.md")
    needed_sections = [
        "Elevator", "Methodology", "Tooling", "AI-Powered Workflow", "Demo Video",
        "Checklist", "Built with",
    ]
    missing_sections = [s for s in needed_sections if s.lower() not in sub.lower()]
    check("docs/SUBMISSION.md carries every Devpost section", not missing_sections, str(missing_sections))
    check("AI_SHOWCASE.md has no leftover [FILL] placeholders", "[FILL" not in read("AI_SHOWCASE.md"))
    check("SUBMISSION.md contains no [FILL] placeholders", "[FILL" not in sub)

    # ------------------------------------------------------------- asset budget
    shipped = [ROOT / "index.html"] + [ROOT / "css/style.css"] + js_files
    shipped_bytes = sum(p.stat().st_size for p in shipped) + sum(
        p.stat().st_size for p in (ROOT / "fonts").iterdir() if p.is_file()
    )
    check("shipped runtime (html+css+js+fonts) is under 300 KB", shipped_bytes < 300 * 1024,
          f"{shipped_bytes / 1024:.1f} KB")

    failed = [c for c in checks if not c[1]]
    print(f"\nSTATIC CHECKS: {len(checks) - len(failed)}/{len(checks)} passed")
    if failed:
        print("FAILED:", [c[0] for c in failed])
        return 1
    print("ALL STATIC CHECKS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
