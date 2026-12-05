#!/usr/bin/env bash
# Lesson 10: a written scope for the agent in AGENTS.md.
f=""
for c in ~/AGENTS.md ~/labs/cyber-10/AGENTS.md ./AGENTS.md; do [ -s "$c" ] && { f=$c; break; }; done
[ -n "$f" ] || { echo "hint: no AGENTS.md in your home folder yet. Write the scope file (step 2)"; exit 1; }
grep -qi "target.lab" "$f" || { echo "hint: the scope should name what may be tested: target.lab, dvwa.lab, juice.lab"; exit 1; }
grep -Eqi "never|ask before|do not" "$f" || { echo "hint: the scope should also say what the agent must never do, and what needs your approval"; exit 1; }
echo "Scope file found ($f). Keep it next to every agent you run."
