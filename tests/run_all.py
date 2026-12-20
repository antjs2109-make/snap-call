#!/usr/bin/env python3
"""
SNAP CALL — run every check in one command.

    python3 tests/run_all.py

Stages:
  1. static integrity / offline / secrets audit   (tests/static_checks.py)
  2. pure-logic unit tests                       (node --test tests/unit.test.mjs)
  3. real-browser end-to-end booth loop          (tests/playloop_test.py, Playwright)

Exit code 0 only when every stage passes. In sandboxes where Chromium needs
bundled NSS libraries, the known syslib directories are added to LD_LIBRARY_PATH
automatically; on a normal developer machine Playwright's own browsers work as is.
"""
from __future__ import annotations

import os
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
TESTS = ROOT / "tests"

SYSLIB_CANDIDATES = [
    "/workspace/.tools/syslibs/usr/lib/x86_64-linux-gnu",
    "/workspace/.local/aptlibs/root/usr/lib/x86_64-linux-gnu",
]
NODE_CANDIDATES = [
    "/workspace/.tools/node-v22.14.0-linux-x64/bin",
    "/workspace/.tools/node/bin",
]


def build_env() -> dict[str, str]:
    env = os.environ.copy()
    extra = [p for p in SYSLIB_CANDIDATES if pathlib.Path(p).is_dir()]
    if extra:
        env["LD_LIBRARY_PATH"] = ":".join(extra + ([env["LD_LIBRARY_PATH"]] if env.get("LD_LIBRARY_PATH") else []))
    path_dirs = [p for p in NODE_CANDIDATES if pathlib.Path(p).is_dir()]
    if path_dirs:
        env["PATH"] = ":".join(path_dirs + [env.get("PATH", "")])
    return env


def run_stage(name: str, cmd: list[str], env: dict[str, str]) -> bool:
    print(f"\n{'=' * 70}\n▶ {name}\n  $ {' '.join(cmd)}\n{'=' * 70}", flush=True)
    proc = subprocess.run(cmd, cwd=str(ROOT), env=env)
    ok = proc.returncode == 0
    print(f"◀ {name}: {'PASS' if ok else f'FAIL (exit {proc.returncode})'}", flush=True)
    return ok


def main() -> int:
    env = build_env()
    results: list[tuple[str, bool]] = []

    results.append(("static", run_stage(
        "1/3 static integrity · offline · secrets audit",
        [sys.executable, str(TESTS / "static_checks.py")], env,
    )))

    node = shutil.which("node", path=env["PATH"])
    if node:
        results.append(("unit", run_stage(
            "2/3 pure-logic unit tests (node --test)",
            [node, "--test", str(TESTS / "unit.test.mjs")], env,
        )))
    else:
        print("\nFAIL  node binary not found — unit stage skipped")
        results.append(("unit", False))

    results.append(("e2e", run_stage(
        "3/3 Playwright end-to-end booth loop",
        [sys.executable, str(TESTS / "playloop_test.py")], env,
    )))

    print(f"\n{'=' * 70}\nSUMMARY")
    for name, ok in results:
        print(f"  {'PASS' if ok else 'FAIL'}  {name}")
    all_ok = all(ok for _, ok in results)
    print("ALL SUITES PASSED" if all_ok else "SOME SUITES FAILED")
    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
