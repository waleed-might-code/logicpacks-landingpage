#!/usr/bin/env bash
# LogicPacks course lab (logicpacks.io/learn/cyber). Runs as you, inside your own machine, in ~/labs/<id>.
mkdir -p ~/scans ~/reports
echo "Starting the practice targets (about 20 seconds)..."
command -v lab >/dev/null 2>&1 && lab start >/dev/null 2>&1 || true
echo "Ready. Follow the steps on the lesson page."
