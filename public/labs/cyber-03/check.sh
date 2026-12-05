#!/usr/bin/env bash
# Lesson 3: traffic to DVWA recorded through mitmproxy, and a nikto scan.
f=~/scans/dvwa.flows
[ -s "$f" ] || { echo "hint: no ~/scans/dvwa.flows yet. Start mitmdump -p 8080 -w ~/scans/dvwa.flows, then send a request with curl -x http://127.0.0.1:8080"; exit 1; }
grep -aq "dvwa.lab" "$f" || { echo "hint: ~/scans/dvwa.flows has no request to dvwa.lab yet. Send one through the proxy (curl -x http://127.0.0.1:8080 http://dvwa.lab/login.php)"; exit 1; }
[ -s ~/scans/nikto-dvwa.txt ] || { echo "hint: proxy part done. Now run nikto -h http://dvwa.lab -maxtime 60s -o ~/scans/nikto-dvwa.txt"; exit 1; }
echo "Proxy capture and nikto scan found."
