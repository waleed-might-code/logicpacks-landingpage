#!/usr/bin/env bash
# Lesson 2: an nmap service scan of target.lab saved to ~/scans/target.txt.
f=~/scans/target.txt
[ -s "$f" ] || { echo "hint: no ~/scans/target.txt yet. Run the nmap -sV ... -oN ~/scans/target.txt step (after lab start)"; exit 1; }
grep -q "target.lab" "$f" || { echo "hint: the scan in ~/scans/target.txt is not of target.lab"; exit 1; }
miss=""
for p in 80 3000 3306; do grep -Eq "^$p/tcp +open" "$f" || miss="$miss $p"; done
[ -z "$miss" ] || { echo "hint: these ports are not shown as open in your scan:$miss. Is lab start running? Scan with -p 22,80,3000,3306"; exit 1; }
echo "Found open ports: $(grep -Eo '^[0-9]+/tcp +open +[^ ]+' "$f" | awk '{print $1" "$3}' | paste -sd, -)"
