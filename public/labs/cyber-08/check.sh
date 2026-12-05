#!/usr/bin/env bash
# Lesson 8: a filled-in report at ~/reports/dvwa-sqli.md.
f=~/reports/dvwa-sqli.md
[ -s "$f" ] || { echo "hint: no ~/reports/dvwa-sqli.md yet. Copy ~/lab/report-template.md there first"; exit 1; }
cmp -s "$f" ~/lab/report-template.md && { echo "hint: the report is still the empty template. Fill in each section"; exit 1; }
grep -Eqi "sql ?injection|sqli" "$f" || { echo "hint: name the finding (SQL injection)"; exit 1; }
grep -Eqi "vulnerabilities/sqli|id=" "$f" || { echo "hint: name the affected URL and parameter (vulnerabilities/sqli, id)"; exit 1; }
grep -Eqi "prepared|parameteri[sz]ed|bind" "$f" || { echo "hint: the fix section should say how: prepared statements / parameterised queries"; exit 1; }
[ "$(wc -w < "$f")" -ge 120 ] || { echo "hint: the report is very short ($(wc -w < "$f") words). Add steps to reproduce and evidence"; exit 1; }
echo "Report looks complete: finding, URL, fix and enough detail to act on."
