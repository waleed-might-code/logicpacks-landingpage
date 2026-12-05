#!/usr/bin/env bash
# Lesson 4: the DVWA users table dumped with sqlmap.
f=$(find ~/scans ~/.local/share/sqlmap/output -name 'users.csv' -path '*' 2>/dev/null | head -1)
[ -n "$f" ] || { echo "hint: no users.csv from sqlmap yet. Run the --dump step (with your PHPSESSID cookie and security=low)"; exit 1; }
grep -qi "admin" "$f" || { echo "hint: $f has no admin row; dump -D dvwa -T users"; exit 1; }
n=$(grep -ci "[0-9a-f]\{32\}" "$f")
[ "$n" -ge 1 ] || { echo "hint: the dump has no password hashes in it"; exit 1; }
echo "Dumped $n users with password hashes ($f)."
