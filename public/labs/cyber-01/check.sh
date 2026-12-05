#!/usr/bin/env bash
# Lesson 1: a note in ~/notes.txt that survives between sessions.
f=~/notes.txt
[ -s "$f" ] || { echo "hint: no ~/notes.txt yet. Run: echo \"lesson 1 done \$(date)\" >> ~/notes.txt"; exit 1; }
grep -qi "lesson 1" "$f" || { echo "hint: ~/notes.txt exists but has no 'lesson 1' line"; exit 1; }
echo "Your note is there: $(grep -i 'lesson 1' "$f" | tail -1)"
