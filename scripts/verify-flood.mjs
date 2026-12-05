// Re-checks every quote in src/flood.js against its live source: node scripts/verify-flood.mjs
import { FLOOD } from '../src/flood.js';
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/131 Safari/537.36' };
const strip = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;/g,'–').replace(/\s+/g, ' ');
for (const f of FLOOD) {
  let text = '', who = '', date = '';
  try {
    if (f.kind === 'x') { const id = f.url.split('/').pop(); const d = await (await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=a`, { headers: UA })).json(); text = d.text; who = d.user.screen_name; date = d.created_at; }
    else if (f.kind === 'mastodon') { const [, host, , id] = f.url.match(/https:\/\/([^/]+)\/(@[^/]+)\/(\d+)/); const d = await (await fetch(`https://${host}/api/v1/statuses/${id}`)).json(); text = strip(d.content); who = d.account.acct; date = d.created_at; }
    else if (f.kind === 'bluesky') { const [, h, p] = f.url.match(/profile\/([^/]+)\/post\/(\w+)/); const did = (await (await fetch(`https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=${h}`)).json()).did; const d = await (await fetch(`https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?depth=0&uri=${encodeURIComponent(`at://${did}/app.bsky.feed.post/${p}`)}`)).json(); text = d.thread.post.record.text.replace(/\s+/g,' '); who = d.thread.post.author.handle; date = d.thread.post.record.createdAt; }
    else { const r = await fetch(f.url, { headers: UA }); text = strip(await r.text()); who = r.status; }
  } catch (e) { console.log('ERR', f.id, e.message); continue; }
  const ok = text.includes(f.quote.replace(/\s+/g, ' '));
  console.log(ok ? 'OK  ' : 'MISS', f.id, who, String(date).slice(0, 10), f.date);
}
