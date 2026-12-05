#!/usr/bin/env bash
# Lesson 6: weak hashes in ~/lab/hashes.txt cracked with John the Ripper.
h=~/lab/hashes.txt
[ -s "$h" ] || { echo "hint: ~/lab/hashes.txt is missing; this lab needs a cyber machine"; exit 1; }
n=0
for fmt in raw-md5 raw-sha1 raw-sha256; do
  c=$(john --show --format=$fmt "$h" 2>/dev/null | grep -Eo '^[0-9]+ password hash(es)? cracked' | grep -Eo '^[0-9]+')
  n=$((n + ${c:-0}))
done
[ "$n" -ge 5 ] || { echo "hint: $n hashes cracked so far. Run john with --format=raw-md5, raw-sha1 and raw-sha256 and the 10k wordlist"; exit 1; }
echo "$n weak hashes cracked. Now you know why fast hashes fail."
