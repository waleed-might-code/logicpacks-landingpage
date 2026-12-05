#!/usr/bin/env bash
# Lesson 5: Juice Shop admin login via SQL injection (and, if done in a browser, the DOM XSS).
j=http://juice.lab:3000
curl -sf -m 5 "$j/rest/admin/application-version" >/dev/null || { echo "hint: Juice Shop is not answering. Run lab start and wait about 20 seconds"; exit 1; }
solved=$(curl -s -m 10 "$j/api/Challenges/?solved=true" | jq -r '.data[].key' 2>/dev/null)
echo "$solved" | grep -q '^loginAdminChallenge$' || { echo "hint: the admin login is not solved yet. Log in with the email ' OR 1=1-- (any password). Note: Juice Shop forgets solved challenges when the targets restart"; exit 1; }
if echo "$solved" | grep -q '^localXssChallenge$'; then echo "Admin login and DOM XSS solved."; else echo "Admin login solved. The DOM XSS needs a browser: try it from the Juice Shop tile when you can."; fi
