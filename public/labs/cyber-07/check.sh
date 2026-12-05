#!/usr/bin/env bash
# Lesson 7: Metasploit's http_version scanner run against target.lab, saved to ~/scans/msf-http.txt.
f=~/scans/msf-http.txt
[ -s "$f" ] || { echo "hint: no ~/scans/msf-http.txt yet. Run the one-line msfconsole -q -x \"...\" | tee ~/scans/msf-http.txt step"; exit 1; }
grep -q "Auxiliary module execution completed" "$f" || { echo "hint: the scanner did not finish. First launch takes 1-2 minutes; run it again"; exit 1; }
grep -Eq "127\.66\.0\.1[0-2]|target\.lab" "$f" || { echo "hint: the scan was not against target.lab (set RHOSTS target.lab)"; exit 1; }
echo "Metasploit scanned your target."
