#!/usr/bin/env bash
command -v python3 >/dev/null && command -v git >/dev/null || { echo "hint: python3 or git missing; use a python machine"; exit 1; }
echo "$(python3 --version), $(git --version)"
