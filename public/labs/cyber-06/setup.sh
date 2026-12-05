#!/usr/bin/env bash
# LogicPacks course lab (logicpacks.io/learn/cyber). Runs as you, inside your own machine, in ~/labs/<id>.
mkdir -p ~/scans
john --list=formats 2>/dev/null | grep -qi raw-md5 || echo "note: this machine's john has no raw-md5; make a fresh cyber machine (the image has John the Ripper jumbo)."
echo "Ready. Follow the steps on the lesson page."
