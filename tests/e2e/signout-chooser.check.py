"""After Sign out the next Sign in shows the account chooser, never the same account again (Waleed 2026-12-23).
The real /access page from public/, the registry and the launcher faked in the browser.
python3 tests/e2e/signout-chooser.check.py [pictures folder]   (Playwright Chromium; nothing leaves this computer)"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public"); OUT = sys.argv[1] if len(sys.argv) > 1 else None; bad = []
def ok(c, m): print("PASS" if c else "FAIL", m); c or bad.append(m)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/access/" % s.server_port
ME = {"handle": "sara", "onboarded": True, "building": "x", "state": "active", "tier": "signed", "credits": {}, "support_id": "LP-7K3Q", "links": []}
H_ = {"Access-Control-Allow-Origin": "*", "Content-Type": "application/json"}
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={"width": 1100, "height": 800}); p = c.new_page(); calls, errs, went = [], [], []
    p.on("pageerror", lambda e: errs.append(str(e)))
    def api(r):
        u = r.request.url; calls.append(u.split("logicpacks.io")[-1])
        if u.endswith("/v1/web/access/me"): return r.fulfill(status=200, body=json.dumps(ME), headers=H_)
        if u.endswith("/v1/web/link-code"): return r.fulfill(status=200, body='{"code":"lc_1"}', headers=H_)
        return r.fulfill(status=200, body="{}", headers=H_)
    p.route("https://api.logicpacks.io/**", api)
    p.route("https://machines.techrealm.online/**", lambda r: (went.append(r.request.url), r.fulfill(status=200, body="<p>launcher</p>", content_type="text/html")))
    p.route(lambda u: not u.startswith("http://127.0.0.1") and "api.logicpacks.io" not in u and "machines.techrealm.online" not in u, lambda r: r.abort())
    # signed in here as @sara; the launcher signed out and sends the person here with ?signout=1&next=machines
    p.goto(BASE); p.evaluate("localStorage.setItem('lp-review-session', JSON.stringify({token: 'tok_sara', handle: 'sara'}))")
    calls.clear(); p.goto(BASE + "?signout=1&next=machines"); p.wait_for_timeout(1500); t = p.text_content("#app")
    ok(any(x.endswith("/v1/web/logout") for x in calls), "the logicpacks.io session ends on the registry too")
    ok(p.evaluate("localStorage.getItem('lp-review-session')") is None, "and is forgotten in this browser")
    ok("Sign in with Google" in t and "signed out" in t and not went, "the sign-in choices show, no going back as @sara (%s)" % " ".join(t.split())[:90])
    ok(p.input_value("input[type=email]") == "", "the email box is empty")
    ok("Welcome back" in t and "Get a workspace" not in t, "sign-in words, not the access list's sign-up ones (fresh eyes #17)")
    g = p.get_attribute("a.gbtn", "href") or ""; ok("/v1/web/google/start" in g and "next=machines" in g, "Google sign-in goes through the registry (prompt=select_account there): " + g[-60:])
    ok("signout" not in p.url and "next=machines" in p.url, "the address keeps only next=machines")
    if OUT: p.screenshot(path=OUT + "/signout-chooser.png")
    # Sign out here: the registry session ends, then the launcher's (its ?signout=1 sends the person back with ?signed_out=1)
    p.evaluate("sessionStorage.clear(); localStorage.setItem('lp-review-session', JSON.stringify({token: 'tok_sara', handle: 'sara'}))"); calls.clear(); went.clear(); p.goto(BASE); p.wait_for_timeout(1500)
    p.click("#navR button:has-text('Sign out')"); p.wait_for_timeout(1200)
    ok(any(x.endswith("/v1/web/logout") for x in calls) and any("signout=1" in u for u in went), "Sign out here ends the launcher's session too: %s" % went[-1:])
    # Switch account on the launcher: ?signout=1&next=machines&switch=1
    p.goto(BASE); p.evaluate("localStorage.setItem('lp-review-session', JSON.stringify({token: 'tok_sara', handle: 'sara'}))"); calls.clear()
    p.goto(BASE + "?signout=1&next=machines&switch=1"); p.wait_for_timeout(1500); t = p.text_content("#app")
    ok("Switch account" in t and "signed out of both" in t and any(x.endswith("/v1/web/logout") for x in calls), "Switch account: signed out of both, asked for the other account")
    if OUT: p.screenshot(path=OUT + "/switch-account.png")
    p.evaluate("localStorage.clear(); sessionStorage.clear()"); p.goto(BASE); p.wait_for_timeout(1200)
    ok("Sign in to LogicPacks." in p.text_content("#app"), "a new visitor without next= sees the plain sign-in (Free is compute only, AI with the $1 plan)")
    ok(not errs, "no page errors %s" % errs[:2])
    b.close()
print("bad:", bad); sys.exit(1 if bad else 0)
