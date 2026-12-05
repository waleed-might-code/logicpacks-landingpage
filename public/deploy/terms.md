# LogicPacks Deploy terms (early access)

Last updated 2026-12-05. These terms add to the general LogicPacks terms (https://logicpacks.io/terms).

## What it is
LogicPacks Deploy is in early access, open in Pakistan first. Frontends deploy to your own Cloudflare account. Backends run on LogicPacks servers in Lahore. Outside Pakistan you can join a waitlist.

## Acceptable use
- No crypto mining, spam or bulk email, phishing, malware, open proxies, VPNs or Tor relays, port scanning, attacks on other systems (including DDoS), or anything illegal in Pakistan.
- Outbound traffic from each backend is limited: about 10 Mbit/s, a cap on new connections per second, and mail (ports 25, 465, 587, 2525), IRC and known mining-pool ports are blocked.
- Each plan has a daily outbound volume (Hobby 2 GB, Student 5 GB, Starter 20 GB, Pro 50 GB). An app that goes over it is suspended automatically until we look at it.

## No uptime promise
- Backends are home-hosted, not in a data center. The servers run on solar and battery. A long load-shedding cut can pause backends; they shut down cleanly and start again by themselves when power returns.
- No uptime number is promised in early access. Do not host anything that must never go down, or payments.
- Hobby and Student backends sleep after 30 minutes without requests and wake on the next one.

## Your data
- /data survives deploys but is not backed up. Keep anything important in a real database.
- Env values you set with `logicpacks deploy env set` are your app's runtime secrets: they are stored on the server that runs your app and passed to it as environment variables.
- We store your email, handle, plan, deploy logs, the env values you set and per-app traffic totals. We never receive your Cloudflare token: it stays on your machine (or in your own GitHub secrets).
- Waitlist: we store your email only and send nothing until deploy opens in your country.

## Suspension
We can stop or suspend any app or account at any time to protect the service or others. Every deployment has an operator kill switch. We tell you why when we can.

## Prices
Early access pricing. No card and no checkout: paid plans are switched on by hand after you ask. Features, limits and prices can change during early access.

## Contact
hello@logicpacks.io · WhatsApp +1 713 632 2262 · LogicPacks by TechRealm, Al Jash Trading, Office 5, Bani Yas West 4, Bani Yas, Abu Dhabi, UAE.
