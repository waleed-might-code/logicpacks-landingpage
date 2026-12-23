#!/usr/bin/env python3
"""Reduced motion on the home page (a11y bug hunt 2026-12-23): with the OS 'Reduce motion' setting on, nothing on the first
screen loops. Before: the hero 3D film autoplayed in a loop (the 'autoplay loop' attributes start it, only the scroll
observer checked the setting) and the logo band kept sliding (its reduced-motion rule came before the .track rule and lost).
Run: python3 tests/a11y/reduced_motion_test.py <built dist folder> [home page html, default landing/index.html]
The dist folder only supplies the films and pictures; the page itself is the given html file."""
import http.server, os, socketserver, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright

DIST = sys.argv[1]
PAGE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "landing", "index.html")
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = partial(Quiet, directory=DIST)
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d" % port
fails = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for rm in ("reduce", "no-preference"):
        ctx = b.new_context(viewport={"width": 1280, "height": 800}, reduced_motion=rm)
        ctx.route(BASE + "/", lambda r: r.fulfill(body=open(PAGE, encoding="utf8").read(), content_type="text/html; charset=utf-8"))
        pg = ctx.new_page(); pg.goto(BASE + "/"); pg.wait_for_timeout(2500)
        # the tab is hidden and shown again (the visibilitychange handler played it again)
        pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(800)
        r = pg.evaluate("""(()=>{const v=document.getElementById('bg');
          const loops=document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations===Infinity).map(a=>a.animationName||'?');
          return {playing:!!v&&!v.paused&&v.currentTime>0, loops}})()""")
        if rm == "reduce":
            if r["playing"]: fails.append("reduced motion: the hero film plays")
            if r["loops"]: fails.append("reduced motion: endless animations run: %s" % r["loops"])
        else:
            if not r["loops"]: fails.append("without the setting the logo band should still slide (test sanity)")
            # Pause motion (WCAG 2.2.2): the film and the band stop, and it is kept for the next visit
            pg.click("#stillB"); pg.wait_for_timeout(400)
            s = pg.evaluate("""(()=>{const v=document.getElementById('bg'),t=document.querySelector('.track');
              return {paused:v.paused, band:getComputedStyle(t).animationPlayState, pressed:document.getElementById('stillB').getAttribute('aria-pressed')}})()""")
            if not s["paused"] or s["band"] != "paused" or s["pressed"] != "true": fails.append("Pause motion does not stop everything: %r" % s)
            pg.reload(); pg.wait_for_timeout(1500)
            if not pg.evaluate("document.documentElement.classList.contains('still') && document.getElementById('bg').paused"): fails.append("Pause motion is not kept after a reload")
            pg.click("#stillB"); pg.wait_for_timeout(800)
            if pg.evaluate("document.getElementById('bg').paused"): fails.append("Play motion does not start the film again")
        ctx.close()
    b.close()
srv.shutdown()
for f in fails: print("FAIL", f)
print("reduced motion:", "FAIL %d" % len(fails) if fails else "ok"); sys.exit(1 if fails else 0)
