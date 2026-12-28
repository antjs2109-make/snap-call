#!/usr/bin/env python3
"""Ad-hoc Playwright probe: verify keyboard Space/Enter gameplay path added by Junie."""
import functools, http.server, math, os, pathlib, socketserver, threading

ROOT = pathlib.Path("/workspace/work/cloud9-snap-call")
PORT = 8745
ORIGIN = f"http://127.0.0.1:{PORT}"

for cand in ("/workspace/.tools/syslibs/usr/lib/x86_64-linux-gnu",
             "/workspace/.local/aptlibs/root/usr/lib/x86_64-linux-gnu"):
    if pathlib.Path(cand).is_dir():
        cur = os.environ.get("LD_LIBRARY_PATH")
        os.environ["LD_LIBRARY_PATH"] = cand + (":" + cur if cur else "")

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
class Quiet(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True
    def log_message(self, *a): pass
httpd = Quiet(("127.0.0.1", PORT), handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

from playwright.sync_api import sync_playwright

def snap(page):
    return page.evaluate("__SNAP__.snapshot()")

results = []
def chk(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL"), label, "—", detail)

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        ctx = browser.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        errs = []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(f"{ORIGIN}/index.html?seed=20270113", wait_until="load")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(300)
        chk("attract state before any input", snap(page)["state"] == "attract", snap(page)["state"])

        page.keyboard.press("Enter")
        page.wait_for_function("__SNAP__.snapshot().state === 'count'", timeout=2000)
        chk("Enter on attract starts the session", snap(page)["state"] == "count")

        page.wait_for_function("__SNAP__.snapshot().state === 'show'", timeout=3000)
        page.keyboard.press("Space")
        page.wait_for_timeout(80)
        s = snap(page)
        toast = page.inner_text("#toast")
        chk("Space during SHOW does not commit the round", s["state"] == "show" and s["result"] is None, s["state"])
        chk("Space during SHOW shows the early nudge", "TOO EARLY" in toast and s["earlyClicks"] == 1, f"{toast!r} earlyClicks={s['earlyClicks']}")

        page.wait_for_function("__SNAP__.snapshot().state === 'aim'", timeout=5000)
        centroid = snap(page)["round"]["centroid"]
        page.keyboard.press("Space")
        page.wait_for_timeout(150)
        s2 = snap(page)
        res = s2["result"]
        exp = math.hypot(800 - centroid["x"], 450 - centroid["y"])
        chk("Space during AIM commits the round", s2["state"] == "feedback" and res is not None, str(s2["state"]))
        chk("keyboard call lands on the default pointer position (800,450) in virtual space",
            res is not None and res.get("click") is not None
            and res["click"]["x"] == 800 and res["click"]["y"] == 450, str(res.get("click") if res else None))
        chk("keyboard call is scored by distance to the centroid",
            res is not None and res["distancePx"] is not None and abs(res["distancePx"] - round(exp)) <= 1,
            f"distancePx={res['distancePx'] if res else None} expected≈{exp:.1f}")
        chk("HUD shows the committed score", s2["score"] == (res["points"] if res else -1), f"score={s2['score']} points={res['points'] if res else None}")
        chk("no console / page errors", not errs, str(errs[:3]))
        browser.close()
finally:
    httpd.shutdown()

fails = [r for r in results if not r[1]]
print(f"\nPROBE: {len(results)-len(fails)}/{len(results)} passed")
raise SystemExit(1 if fails else 0)
