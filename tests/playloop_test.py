#!/usr/bin/env python3
"""
SNAP CALL — end-to-end booth loop test (headless Chromium via Playwright).

Covers the loop the brief asks for, with real mouse/touch/keyboard input:
  attract → early click nudge → start (any click) → 6 rounds of flash/click
  distance scoring → live combo → summary → initials (keypad + keyboard "MOM")
  → local leaderboard → idle auto-reset (15s) → second session
  → PLAY AGAIN starts directly → all-timeout session (0 pts) → SKIP
  → reload persistence → keyboard mute → top-10 rules → seeded replay
  → resize coordinate mapping → ?mode=board second display + live update
  → portrait/landscape phone pass

Also asserts:
  * console errors / uncaught page errors == 0
  * zero external network requests (every asset is same-origin: 100% offline)
  * no clipped/overflowing leaderboard or summary content (layout boxes)
  * per-screen idle window is a full 15 s even after auto-advance (regression)

Screenshots are written to docs/ (seeded with demo scores so the board looks
like a booth that has already been played):
  shot1_attract.png · shot2_play.png · shot3_result.png · shot4_board.png
  shot5_initials.png · shot6_board_mode.png
  shot7_mobile_portrait.png · shot7_mobile_landscape.png

Run:  python3 tests/playloop_test.py        (or: python3 tests/run_all.py)
"""
from __future__ import annotations

import functools
import http.server
import os
import pathlib
import socketserver
import sys
import threading

# Some sandboxes ship Chromium's NSS/X libraries in a separate directory.
for _cand in (
    "/workspace/.tools/syslibs/usr/lib/x86_64-linux-gnu",
    "/workspace/.local/aptlibs/root/usr/lib/x86_64-linux-gnu",
):
    if pathlib.Path(_cand).is_dir():
        _cur = os.environ.get("LD_LIBRARY_PATH")
        os.environ["LD_LIBRARY_PATH"] = _cand + (":" + _cur if _cur else "")

ROOT = pathlib.Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
DOCS.mkdir(exist_ok=True)
PORT = 8731
ORIGIN = f"http://127.0.0.1:{PORT}"
LB_KEY = "snapcall.leaderboard.v1"

# Click offsets in virtual px, spread across the scoring tiers so the score
# screen shows a realistic mix of PERFECT / GREAT / GOOD.
CLICK_OFFSETS = [0, 35, 70, 120, 20, 55]

DEMO_ENTRIES = [
    ("KIM", 8120), ("LEE", 7640), ("PRK", 6980), ("CHN", 6320),
    ("JNG", 5740), ("HSU", 4980), ("MIN", 4210), ("RYU", 3560),
]

failures: list[str] = []
passed = 0


def check(label: str, ok: bool, detail: str = "") -> bool:
    global passed
    print(f"{'PASS' if ok else 'FAIL'}  {label}{(' — ' + detail) if detail else ''}")
    if ok:
        passed += 1
    else:
        failures.append(label)
    return ok


def serve(directory: pathlib.Path, port: int):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))

    class Quiet(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

        def log_message(self, *args):
            pass

    httpd = Quiet(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def snapshot(page):
    return page.evaluate("__SNAP__.snapshot()")


def wait_state(page, state, timeout=8000):
    page.wait_for_function(f"__SNAP__.snapshot().state === '{state}'", timeout=timeout)


def seed_page(page, rows):
    """Write sample scores into the local leaderboard, then reload."""
    page.evaluate(
        """(rows) => {
            const now = Date.now();
            const entries = rows.map(([initials, score], i) => ({
                id: 'seed-' + i, initials, score, rounds: 6, combo: false,
                createdAt: now - (rows.length - i) * 60000,
            }));
            localStorage.setItem('snapcall.leaderboard.v1', JSON.stringify(entries));
        }""",
        rows,
    )
    page.reload(wait_until="load")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(700)


def box(page, selector):
    return page.evaluate(
        """(sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
        }""",
        selector,
    )


def contains(outer, inner, tol=1.5):
    return (
        outer is not None and inner is not None
        and inner["x"] >= outer["x"] - tol and inner["y"] >= outer["y"] - tol
        and inner["right"] <= outer["right"] + tol and inner["bottom"] <= outer["bottom"] + tol
    )


def click_centroid(page, offset=0):
    """Click the current round's centroid (+offset px horizontally)."""
    c = snapshot(page)["round"]["centroid"]
    pt = page.evaluate(f"__SNAP__.toScreen({c['x']}, {c['y']})")
    page.mouse.click(pt["x"] + offset, pt["y"])


def main() -> int:
    from playwright.sync_api import sync_playwright

    httpd = serve(ROOT, PORT)
    console_errors: list[str] = []
    page_errors: list[str] = []
    requests: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
            ctx = browser.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=1)
            ctx.route("**/*", lambda route: (
                route.abort() if not route.request.url.startswith((ORIGIN, "data:")) else route.continue_()
            ))

            page = ctx.new_page()
            page.on("console", lambda m: console_errors.append(f"{m.type}: {m.text}") if m.type == "error" else None)
            page.on("pageerror", lambda e: page_errors.append(str(e)))
            page.on("request", lambda r: requests.append(r.url))

            # ---------------------------------------------------------- attract
            page.goto(f"{ORIGIN}/index.html", wait_until="load")
            page.evaluate("document.fonts.ready")
            seed_page(page, DEMO_ENTRIES)  # demo booth history, so the board isn't empty
            snap = snapshot(page)
            check("boots into attract mode", snap["state"] == "attract", snap["state"])
            check("build version is exposed", snap["version"] == "1.1.0", str(snap["version"]))
            check("attract shows the START call-to-action", page.is_visible("#attract .press"))
            check("attract stage carries state-attract class", "state-attract" in snap["stateEl"])
            rows = page.locator("#attract-board li").all_inner_texts()
            check("attract shows the local leaderboard", len(rows) == len(DEMO_ENTRIES), f"{len(rows)} rows")
            panel = box(page, ".board-panel")
            last_row = box(page, "#attract-board li:last-child")
            check("attract leaderboard rows stay inside their panel (no overflow)",
                  contains(panel, last_row), f"panel bottom {panel['bottom']:.0f} / row bottom {last_row['bottom']:.0f}")
            stage_box = box(page, "#stage")
            check("stage fills the 16:9 viewport exactly",
                  abs(stage_box["w"] - 1600) < 1 and abs(stage_box["h"] - 900) < 1,
                  f"{stage_box['w']:.0f}x{stage_box['h']:.0f}")
            page.wait_for_timeout(500)
            page.screenshot(path=str(DOCS / "shot1_attract.png"))

            # one click anywhere starts the session (and is not consumed as a shot)
            page.mouse.click(1200, 700)
            wait_state(page, "count", timeout=2000)
            check("first click starts the session", True)
            s0 = snapshot(page)
            check("start click is not consumed as a shot", s0["roundIndex"] == 0 and s0["score"] == 0)

            # ------------------------------------------------------ 6 play rounds
            tiers = []
            got_play_shot = False
            early_done = False
            combo_seen = False
            for i, off in enumerate(CLICK_OFFSETS):
                wait_state(page, "show", timeout=6000)
                rnd = snapshot(page)["round"]
                check(f"round {i + 1} reached the flash", rnd is not None and rnd["index"] == i)
                live = page.inner_text("#sr-live")
                if i == 0:
                    check("screen reader live region announces WATCH",
                          "Watch the map" in live, live)

                # round 1: an over-eager click during the flash must not score,
                # must not be consumed, and must show a short nudge instead.
                if i == 0 and not early_done:
                    page.mouse.click(800, 450)
                    page.wait_for_timeout(60)
                    early_snap = snapshot(page)
                    check("early click during WATCH is ignored (round not committed)",
                          early_snap["state"] == "show" and early_snap["result"] is None,
                          early_snap["state"])
                    check("early click shows TOO EARLY nudge and is counted",
                          early_snap["earlyClicks"] == 1 and page.is_visible("#toast")
                          and "TOO EARLY" in page.inner_text("#toast"),
                          page.inner_text("#toast"))
                    early_done = True

                if not got_play_shot and rnd["enemies"] >= 3:
                    page.wait_for_timeout(140)  # a little into the 500–600 ms exposure
                    page.screenshot(path=str(DOCS / "shot2_play.png"))
                    got_play_shot = True
                    check("shot2 captured during a multi-enemy flash", True,
                          f"{rnd['enemies']} enemies in {rnd['zone']}")

                wait_state(page, "aim", timeout=3000)
                if i == 0:
                    live = page.inner_text("#sr-live")
                    check("screen reader live region announces NOW",
                          "Click where they were" in live, live)
                click_centroid(page, off)
                wait_state(page, "feedback", timeout=1500)
                res = snapshot(page)["result"]
                tiers.append((res["tier"], res["distancePx"], res["points"]))
                check(f"round {i + 1} scored by distance, not pass/fail",
                      res["distancePx"] is not None and res["distancePx"] <= off + 2,
                      f"{res['distancePx']}px → {res['tier']} {res['points']}pts")
                if i == 2:
                    combo_text = page.inner_text("#hud-combo")
                    combo_seen = "COMBO" in combo_text and "1.2" in combo_text
                    check("live HUD shows the combo activating after 3 GREAT+ rounds",
                          combo_seen, combo_text or "(empty)")
                page.wait_for_timeout(60)

            if not got_play_shot:
                page.screenshot(path=str(DOCS / "shot2_play.png"))
                check("shot2 captured during a multi-enemy flash", False, "no round had 3+ enemies")

            # ---------------------------------------------------------- summary
            wait_state(page, "summary", timeout=8000)
            page.wait_for_timeout(800)  # score roll + chips
            totals = snapshot(page)["totals"]
            check("session total is built from 6 rounds", totals["played"] == 6 and totals["total"] > 0,
                  f"base={totals['base']} total={totals['total']} combo={totals['combo']}")
            check("tiers really differ across the run", len({t[0] for t in tiers}) >= 3, str({t[0] for t in tiers}))
            check("summary shows the score", page.inner_text("#sum-score").strip() not in ("", "0"),
                  page.inner_text("#sum-score"))
            check("summary shows 6 round chips", page.locator("#sum-chips .chip").count() == 6)
            chip_vals = [
                int(t.replace("+", "").replace(",", ""))
                for t in page.locator("#sum-chips .chip b").all_inner_texts()
                if t.strip() not in ("—", "")
            ]
            check("round chips add up to the base score (no hidden points)",
                  sum(chip_vals) == totals["base"], f"{sum(chip_vals)} vs {totals['base']}")
            note = page.inner_text("#sum-note")
            check("summary explains the combo math (BASE × 1.2 = TOTAL)",
                  totals["combo"] and "BASE" in note and "× 1.2" in note and "COMBO" in note
                  and f"{totals['total']:,}" in note, note)
            record_text = page.inner_text("#sum-record")
            check("summary shows the local best to beat",
                  record_text == "LOCAL BEST 8,120" and snapshot(page)["isRecord"] is False, record_text)
            stage_box = box(page, "#stage")
            sum_box = box(page, ".sum")
            check("summary block fits inside the stage",
                  contains(stage_box, sum_box), f"{sum_box['w']:.0f}x{sum_box['h']:.0f}")
            page.screenshot(path=str(DOCS / "shot3_result.png"))

            # --------------------------------------------------------- initials
            wait_state(page, "initials", timeout=6000)
            check("summary auto-advances to initials", True)
            idle_left = snapshot(page)["idleLeftMs"]
            check("initials screen after auto-advance gets a full 15s idle window",
                  idle_left >= 13000, f"idleLeftMs={idle_left:.0f}")
            page.screenshot(path=str(DOCS / "shot5_initials.png"))
            for letter in ["a", "b", "c"]:
                page.click(f"#keypad .key[data-key='{letter}']")
                page.wait_for_timeout(80)
            check("keypad fills the 3 slots", page.inner_text("#slots").replace("\n", "") == "ABC",
                  page.inner_text("#slots").replace("\n", ""))
            key_count = page.locator("#keypad .key").count()
            check("keypad has 26 letters + DEL + OK", key_count == 28, str(key_count))
            page.click("#init-ok")

            # ------------------------------------------------------------ board
            wait_state(page, "board", timeout=3000)
            rows = page.locator("#board-list li").all_inner_texts()
            check("board lists the new entry", any("ABC" in r for r in rows), str(rows[:3]))
            check("board has every entry (8 demo + 1 new)", len(rows) == len(DEMO_ENTRIES) + 1, f"{len(rows)} rows")
            check("board highlights exactly the new row", page.locator("#board-list li.is-new").count() == 1)
            sub = page.inner_text("#board-sub")
            check("board announces the new rank", "NEW ENTRY · #3 ON THE BOARD" in sub and "NEW LOCAL BEST" not in sub, sub)
            page.screenshot(path=str(DOCS / "shot4_board.png"))

            stored = page.evaluate(f"JSON.parse(localStorage.getItem('{LB_KEY}'))")
            check("run persisted to localStorage", bool(stored) and any(e["initials"] == "ABC" for e in stored),
                  f"{len(stored)} entries")

            # ------------------------------------- idle auto reset (15s, booth)
            check("auto-reset countdown is visible", "AUTO RESET IN" in page.inner_text("#board-auto"),
                  page.inner_text("#board-auto"))
            idle_left = snapshot(page)["idleLeftMs"]
            check("board screen gets its own full 15s idle window", idle_left >= 13500, f"idleLeftMs={idle_left:.0f}")
            board_wrap = box(page, ".board-wrap")
            last_board_row = box(page, "#board-list li:last-child")
            check("board rows stay inside the board panel", contains(board_wrap, last_board_row))
            page.wait_for_timeout(16000)
            check("15s of no input returns to attract", snapshot(page)["state"] == "attract")
            rows = page.locator("#attract-board li").all_inner_texts()
            check("attract leaderboard shows the saved run", any("ABC" in r for r in rows), str(rows[:2]))

            # ------------------------------------------- second session (keyboard)
            page.mouse.click(600, 500)
            wait_state(page, "aim", timeout=6000)
            s1 = snapshot(page)
            check("a second session starts cleanly after a reset",
                  s1["roundIndex"] == 0 and s1["score"] == 0,
                  f"round {s1['roundIndex'] + 1}, score {s1['score']}")
            click_centroid(page, 0)
            for _ in range(5):
                wait_state(page, "aim", timeout=6000)
                click_centroid(page, 12)
            wait_state(page, "summary", timeout=6000)
            wait_state(page, "initials", timeout=6000)
            idle_left = snapshot(page)["idleLeftMs"]
            check("second initials screen also gets a full 15s idle window", idle_left >= 13000, f"{idle_left:.0f}")
            page.keyboard.press("m")
            page.wait_for_timeout(80)
            after_m = snapshot(page)
            check("typing M on the initials screen enters the letter M (not mute)",
                  after_m["initials"] == "M" and after_m["muted"] is False,
                  f"initials={after_m['initials']} muted={after_m['muted']}")
            page.keyboard.press("o")
            page.keyboard.press("m")
            page.wait_for_timeout(80)
            check("keyboard types MOM into the slots",
                  page.inner_text("#slots").replace("\n", "") == "MOM",
                  page.inner_text("#slots").replace("\n", ""))
            page.keyboard.press("Backspace")
            page.wait_for_timeout(60)
            check("backspace deletes a letter", snapshot(page)["initials"] == "MO")
            page.keyboard.press("m")
            page.keyboard.press("Enter")
            wait_state(page, "board", timeout=3000)
            rows = page.locator("#board-list li").all_inner_texts()
            check("Enter submits keyboard initials and saves MOM", any("MOM" in r for r in rows), str(rows[:4]))

            # -------------------------------------- PLAY AGAIN starts directly
            page.click("#again-btn")
            wait_state(page, "count", timeout=2000)
            page.wait_for_timeout(80)
            s2 = snapshot(page)
            check("PLAY AGAIN starts a new round directly (no extra attract click)",
                  s2["roundIndex"] == 0 and s2["score"] == 0 and "state-play" in s2["stateEl"],
                  f"{s2['state']} round {s2['roundIndex'] + 1}")

            # ------------------------------- all-timeout session (0 points, SKIP)
            # Keep the idle watchdog alive with an early click during each flash;
            # never call, so every round times out as MISSED (0 pts).
            for i in range(6):
                wait_state(page, "show", timeout=6000)
                page.mouse.click(800, 450)  # early click: refreshes idle, never scores
                wait_state(page, "feedback", timeout=4000)
                r = snapshot(page)["result"]
                check(f"timeout round {i + 1} is MISSED with 0 points",
                      r["timedOut"] is True and r["points"] == 0, f"{r['tier']} {r['points']}")
            wait_state(page, "summary", timeout=4000)
            page.wait_for_timeout(300)
            zero = snapshot(page)["totals"]
            check("all-timeout session scores 0 with no combo",
                  zero["played"] == 6 and zero["total"] == 0 and zero["combo"] is False,
                  f"played={zero['played']} total={zero['total']}")
            check("zero-score summary reads WARMING UP",
                  page.inner_text("#sum-grade").strip() == "WARMING UP", page.inner_text("#sum-grade"))
            chips_zero = page.locator("#sum-chips .chip b").all_inner_texts()
            check("timeout chips show — on every round", chips_zero == ["—"] * 6, str(chips_zero))
            wait_state(page, "initials", timeout=6000)
            idle_left = snapshot(page)["idleLeftMs"]
            check("initials after a 30s no-click run still gets 15s (idle window regression)",
                  idle_left >= 13000, f"idleLeftMs={idle_left:.0f}")
            page.click("#init-skip")
            wait_state(page, "board", timeout=3000)
            check("SKIP shows the not-saved notice",
                  "SCORE NOT SAVED" in page.inner_text("#board-sub"), page.inner_text("#board-sub"))
            before_skip = page.evaluate(f"JSON.parse(localStorage.getItem('{LB_KEY}')).length")
            check("SKIP does not add a leaderboard row", before_skip == len(DEMO_ENTRIES) + 2, str(before_skip))
            page.mouse.click(800, 140)
            wait_state(page, "attract", timeout=3000)

            # ------------------------------------------------- reload persistence
            page.reload(wait_until="load")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(600)
            check("reload lands back in attract", snapshot(page)["state"] == "attract")
            rows = page.locator("#attract-board li").all_inner_texts()
            check("leaderboard survives reload (offline storage)",
                  any("ABC" in r for r in rows) and any("MOM" in r for r in rows), str(rows[:4]))

            # ------------------------------------------------------ mute toggle
            check("sound starts on", page.inner_text("#mute-label") == "SOUND ON")
            page.keyboard.press("m")
            page.wait_for_timeout(120)
            check("M key toggles mute on attract",
                  page.inner_text("#mute-label") == "SOUND OFF" and snapshot(page)["muted"] is True,
                  page.inner_text("#mute-label"))
            page.keyboard.press("m")
            page.wait_for_timeout(120)
            check("M key toggles sound back on", snapshot(page)["muted"] is False)
            page.click("#mute-btn")
            page.wait_for_timeout(150)
            check("mute button flips to SOUND OFF",
                  page.inner_text("#mute-label") == "SOUND OFF" and snapshot(page)["muted"] is True,
                  page.inner_text("#mute-label"))
            page.reload(wait_until="load")
            page.wait_for_timeout(400)
            check("mute preference survives reload",
                  snapshot(page)["muted"] is True and page.inner_text("#mute-label") == "SOUND OFF")
            page.click("#mute-btn")
            page.wait_for_timeout(120)
            check("sound can be switched back on", snapshot(page)["muted"] is False)

            # ------------------------------------------------ top-10 rules
            seed_page(page, [("AAA", 1200), ("BBB", 9800), ("CCC", 4300), ("DDD", 1200),
                             ("EEE", 7000), ("FFF", 3100), ("GGG", 8600), ("HHH", 5500),
                             ("III", 2400), ("JJJ", 6400), ("KKK", 1500), ("LLL", 9100)])
            rows = page.locator("#attract-board li").all_inner_texts()
            check("leaderboard keeps exactly 10 entries", len(rows) == 10, f"{len(rows)} rows")
            scores = [int(r.split("\n")[2].replace(",", "")) for r in rows]
            check("leaderboard sorted best-first", scores == sorted(scores, reverse=True) and scores[0] == 9800, str(scores))
            check("only the top 10 survive (two 1,200s cut)", scores.count(1200) == 0 and 1500 in scores, str(scores))

            # ----------------------------------------- deterministic seeded replay
            page.goto(f"{ORIGIN}/index.html?seed=20270113", wait_until="load")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(400)
            check("?seed= is picked up as a deterministic seed", snapshot(page)["seedOverride"] == 20270113,
                  str(snapshot(page)["seedOverride"]))
            page.mouse.click(800, 450)
            wait_state(page, "show", timeout=4000)
            first = snapshot(page)
            page.evaluate("__SNAP__.reset()")
            page.wait_for_timeout(150)
            page.mouse.click(800, 450)
            wait_state(page, "show", timeout=4000)
            second = snapshot(page)
            check("seeded session replays identical rounds (same seed, same layout)",
                  first["seed"] == 20270113 and first["seed"] == second["seed"]
                  and first["round"]["centroid"] == second["round"]["centroid"]
                  and first["round"]["targets"] == second["round"]["targets"],
                  f"centroid {first['round']['centroid']}")
            page.evaluate("__SNAP__.reset()")
            page.goto(f"{ORIGIN}/index.html", wait_until="load")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(400)

            # -------------------------------------- resize / coordinate mapping
            page.set_viewport_size({"width": 1100, "height": 690})
            page.wait_for_timeout(300)
            page.mouse.click(550, 345)
            wait_state(page, "show", timeout=4000)
            wait_state(page, "aim", timeout=3000)
            click_centroid(page, 0)
            wait_state(page, "feedback", timeout=1500)
            res = snapshot(page)["result"]
            check("scoring stays exact after a window resize",
                  res["distancePx"] is not None and res["distancePx"] <= 2, f"{res['distancePx']}px at 1100x690")
            page.set_viewport_size({"width": 1600, "height": 900})
            page.evaluate("__SNAP__.reset()")
            page.wait_for_timeout(250)

            # -------------------------------------------------- second display
            board = ctx.new_page()
            board.on("pageerror", lambda e: page_errors.append(str(e)))
            board.goto(f"{ORIGIN}/index.html?mode=board", wait_until="load")
            board.wait_for_timeout(600)
            bm_rows = board.locator("#bm-list li").all_inner_texts()
            check("?mode=board renders the top 10", board.is_visible("#boardmode") and len(bm_rows) == 10,
                  f"{len(bm_rows)} rows")
            check("board mode sets its own page title", "Leaderboard" in board.title(), board.title())
            board.screenshot(path=str(DOCS / "shot6_board_mode.png"))
            # live update: a fresh score written by the game tab reaches the board
            page.evaluate(
                """() => {
                    const rows = JSON.parse(localStorage.getItem('snapcall.leaderboard.v1'));
                    rows.push({ id: 'live-zzz', initials: 'ZZZ', score: 9999, rounds: 6, combo: true, createdAt: Date.now() });
                    localStorage.setItem('snapcall.leaderboard.v1', JSON.stringify(rows));
                }"""
            )
            board.wait_for_function(
                "document.querySelector('#bm-list li .init')?.textContent.replace('NEW','').trim() === 'ZZZ'",
                timeout=5000,
            )
            check("second display updates live when a new top score lands",
                  "9,999" in board.locator("#bm-list li").first.inner_text()
                  and "is-new" in (board.locator("#bm-list li").first.get_attribute("class") or ""),
                  board.locator("#bm-list li").first.inner_text().replace("\n", " "))
            board.evaluate("localStorage.clear()")
            board.wait_for_timeout(2300)
            check("empty board mode shows the waiting message",
                  board.locator("#bm-list li.empty").count() == 1, board.inner_text("#bm-list"))
            board.close()

            # ------------------------------------------------------- mobile pass
            mobile = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                         is_mobile=True, has_touch=True)
            mpage = mobile.new_page()
            mpage.on("console", lambda m: console_errors.append(f"{m.type}: {m.text}") if m.type == "error" else None)
            mpage.on("pageerror", lambda e: page_errors.append(str(e)))
            mpage.goto(f"{ORIGIN}/index.html", wait_until="load")
            mpage.evaluate("document.fonts.ready")
            mpage.wait_for_timeout(700)
            check("portrait phone gets the rotate prompt",
                  mpage.is_visible("#rotate") and not mpage.is_visible("#stage"))
            mpage.goto(f"{ORIGIN}/index.html?mode=board", wait_until="load")
            mpage.wait_for_timeout(400)
            check("portrait second display is never told to rotate",
                  mpage.is_visible("#boardmode") and not mpage.is_visible("#rotate"))
            mpage.goto(f"{ORIGIN}/index.html", wait_until="load")
            mpage.wait_for_timeout(400)
            mpage.screenshot(path=str(DOCS / "shot7_mobile_portrait.png"))
            mobile.close()

            land = browser.new_context(viewport={"width": 844, "height": 390}, device_scale_factor=2,
                                       is_mobile=True, has_touch=True)
            lpage = land.new_page()
            lpage.on("pageerror", lambda e: page_errors.append(str(e)))
            lpage.goto(f"{ORIGIN}/index.html", wait_until="load")
            lpage.evaluate("document.fonts.ready")
            lpage.wait_for_timeout(700)
            box_l = lpage.evaluate("() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.width, r.height]; }")
            check("landscape phone gets a 16:9 stage",
                  lpage.is_visible("#stage") and abs(box_l[0] / box_l[1] - 16 / 9) < 0.02,
                  f"stage {round(box_l[0])}x{round(box_l[1])}")
            lpage.screenshot(path=str(DOCS / "shot7_mobile_landscape.png"))
            lpage.tap("#stage")
            lpage.wait_for_function("__SNAP__.snapshot().state !== 'attract'", timeout=3000)
            check("touch starts the game on mobile landscape", True, snapshot(lpage)["state"])
            land.close()

            # ------------------------------------------------------- error budget
            check("no console errors", len(console_errors) == 0, "; ".join(console_errors[:3]))
            check("no uncaught page errors", len(page_errors) == 0, "; ".join(page_errors[:3]))
            external = [u for u in requests if not u.startswith((ORIGIN, "data:"))]
            check("zero external requests (100% offline assets)", len(external) == 0, str(external[:3]))
            print(f"\nrequests served locally: {len(requests)} (html, css, js modules, fonts)")

            browser.close()
    finally:
        httpd.shutdown()

    total = passed + len(failures)
    print(f"\nCHECKS: {passed}/{total} passed")
    print("ALL CHECKS PASSED" if not failures else f"{len(failures)} FAILED: {failures}")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
