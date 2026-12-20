"""/access after a sign-in never stays blank. The real page and its scripts from public/, the registry faked in the browser.
python3 tests/e2e/access-never-blank.check.py [pictures folder]   (Playwright Chromium; nothing leaves this computer)"""
import functools, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public"); OUT = sys.argv[1] if len(sys.argv) > 1 else None; bad = []
def ok(c, m): print("PASS" if c else "FAIL", m); c or bad.append(m)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/access/" % s.server_port
NEW = {"handle": "newbie", "onboarded": False, "building": None, "state": "active", "tier": "signed", "credits": {}}
OLD = {"handle": "sara", "onboarded": True, "building": "a salon page", "state": "active", "tier": "signed", "credits": {}, "support_id": "LP-7K3Q", "links": []}

def run(pw, name, frag, me, expect, after=None, wait=1500, init=None):
    b = pw.chromium.launch(); p = b.new_page(viewport={"width": 1100, "height": 800}); calls = []; errs = []
    if init: p.add_init_script(init)
    p.on("pageerror", lambda e: errs.append(str(e)))
    def api(route):
        u = route.request.url; calls.append(u.split("logicpacks.io")[-1])
        if u.endswith("/v1/web/access/me"):
            return me(route, len([c for c in calls if c.endswith("/access/me")]))
        if "/ai/v1/account/balance" in u:
            return route.fulfill(status=200, body="{}", headers={"Access-Control-Allow-Origin": "*"})
        return route.fulfill(status=200, body="{}", headers={"Access-Control-Allow-Origin": "*"})
    p.route("https://api.logicpacks.io/**", api)
    p.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort() if "api.logicpacks.io" not in r.request.url else r.fallback())
    t0 = time.time(); p.goto(BASE + frag)
    p.wait_for_timeout(250); first = p.text_content("#app").strip()
    ok(first != "", "%s: something shows at once (%r)" % (name, first[:40]))
    p.wait_for_timeout(wait); txt = p.text_content("#app")
    ok(expect(txt), "%s: %s" % (name, " ".join(txt.split())[:110]))
    if after: after(p, calls)
    ok(not errs, "%s: no page errors %s" % (name, errs[:2]))
    if OUT: p.screenshot(path="%s/%s.png" % (OUT, name))
    b.close(); return calls

J = lambda d, st=200: (lambda r, n: r.fulfill(status=st, body=json.dumps(d), headers={"Access-Control-Allow-Origin": "*", "Content-Type": "application/json"}))
with sync_playwright() as pw:
    # a brand-new Google account: the callback sends #g=<ticket> (pick a handle), or a session whose setup isn't finished
    run(pw, "new-google-ticket", "#g=lpg_test&h=newbie", J(NEW), lambda t: "Create my account" in t and "Your handle" in t)
    run(pw, "new-google-session", "#t=lpw_test", J(NEW), lambda t: "Finish setup" in t)
    run(pw, "known", "#t=lpw_test", J(OLD), lambda t: "Loading" not in t and "did not load" not in t)
    # the profile never answers: after 12 s a message, Try again works
    def hang(r, n):
        if n == 1: return None            # never answered
        return J(OLD)(r, n)
    def again(p, calls):
        p.click("text=Try again"); p.wait_for_timeout(1200); t = p.text_content("#app")
        ok("did not load" not in t and calls.count("/v1/web/access/me") == 2, "slow: Try again loads the account")
    run(pw, "slow", "#t=lpw_test", hang, lambda t: "did not load" in t and "taking too long" in t and "Try again" in t and "Try again" in t, again, wait=12600)
    # a slow answer (8 s) that still ends in the profile: Loading, then the account, no message
    def slow8(p, calls):
        t = p.text_content("#app"); ok("Loading" in t and "did not load" not in t, "slow-8s: still Loading at 3 s, no message")
        p.wait_for_timeout(7000); t = p.text_content("#app"); ok("supportID" in t and "did not load" not in t, "slow-8s: the account after 8 s")
    late = "const f0 = window.fetch; window.fetch = (u, o) => String(u).endsWith('/v1/web/access/me') ? new Promise((ok) => setTimeout(() => ok(new Response(%s, { status: 200 })), 8000)) : f0(u, o);" % json.dumps(json.dumps(OLD))
    run(pw, "slow-8s", "#t=lpw_test", J(OLD), lambda t: "Loading" in t, slow8, wait=2700, init=late)
    # the connection drops once: tried again by itself, no message
    def drop_once(r, n):
        return r.abort() if n == 1 else J(OLD)(r, n)
    def twice(p, calls): ok(calls.count("/v1/web/access/me") == 2, "dropped once: asked a second time by itself")
    run(pw, "dropped-once", "#t=lpw_test", drop_once, lambda t: "did not load" not in t and "Loading" not in t, twice, wait=2500)
    # down for good: the message, still signed in, the top bar has no empty @
    def down(p, calls):
        ok(p.text_content("#navR").strip().startswith("Docs") and "@" not in p.text_content("#navR"), "no empty @ in the top bar")
    run(pw, "down", "#t=lpw_test", lambda r, n: r.abort(), lambda t: "could not reach LogicPacks" in t and "still signed in" in t, down, wait=2500)
    # a server error is shown, not hidden
    run(pw, "error", "#t=lpw_test", J({"error": "Something went wrong on our side."}, 500), lambda t: "Something went wrong on our side." in t and "Try again" in t)
    # an expired sign-in: back to the sign-in page with the reason
    run(pw, "expired", "#t=lpw_test", J({"error": "x"}, 401), lambda t: "sign-in expired" in t and "Sign in with Google" in t)
sys.exit(bool(bad))
