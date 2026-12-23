#!/usr/bin/env python3
"""axe-core (WCAG 2.0/2.1/2.2 A and AA) on the built home page in Chromium and WebKit, with and without reduced motion,
and with the waitlist dialog open. Fails on any serious or critical violation.
Run: AXE=<path to axe.min.js> python3 tests/a11y/axe_home_test.py dist"""
import http.server, os, socketserver, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright
DIST = sys.argv[1]
AXE = open(os.environ.get("AXE") or os.path.expanduser("~/Desktop/waleed_codes/lp/gt/axe/node_modules/axe-core/axe.min.js")).read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), partial(Q, directory=DIST)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]; bad = 0
def run(pg, where):
    global bad
    pg.evaluate(AXE)
    r = pg.evaluate("(t)=>axe.run(document,{runOnly:{type:'tag',values:t},resultTypes:['violations']}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,at:v.nodes.slice(0,3).map(x=>x.target.join(' '))})))", TAGS)
    for v in r:
        s = v["impact"] in ("serious", "critical"); bad += s
        print(("FAIL " if s else "note ") + "%s: %s (%s) x%d %s" % (where, v["id"], v["impact"], v["n"], v["at"]))
    if not r: print("ok   %s" % where)
with sync_playwright() as p:
    for name in ("chromium", "webkit"):
        b = getattr(p, name).launch()
        for rm in ("no-preference", "reduce"):
            pg = b.new_page(viewport={"width": 1280, "height": 800}, reduced_motion=rm)
            pg.goto("http://127.0.0.1:%d/" % port); pg.wait_for_timeout(1500)
            run(pg, "%s %s home" % (name, rm))
            if rm == "no-preference":
                pg.click("button.btn[data-join]"); pg.wait_for_timeout(500); run(pg, "%s waitlist dialog" % name)
            pg.close()
        b.close()
srv.shutdown(); print("axe home:", "FAIL %d" % bad if bad else "ok"); sys.exit(1 if bad else 0)
