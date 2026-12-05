#!/usr/bin/env bash
# Lesson 9: DVWA's low.php patched to a prepared statement, and the attack no longer works.
f=~/lab/dvwa/vulnerabilities/sqli/source/low.php
[ -f "$f" ] || { echo "hint: $f is missing"; exit 1; }
grep -Eq "prepare *\(" "$f" || { echo "hint: low.php has no prepare( call yet. Copy the pattern from impossible.php"; exit 1; }
grep -Eq "WHERE user_id *= *'\\\$id'" "$f" && { echo "hint: the query still puts \$id straight into the SQL"; exit 1; }
php -l "$f" >/dev/null 2>&1 || { echo "hint: low.php has a PHP syntax error: $(php -l "$f" 2>&1 | head -1)"; exit 1; }
echo "low.php uses a prepared statement. Re-run the lesson 4 sqlmap command to see it fail."
