#!/usr/bin/env bash
curl -sf -m 5 localhost:8000/health | grep -q '"ok"' || { echo "hint: nothing answers on localhost:8000/health. Start it: PORT=8000 uvicorn main:app --host 0.0.0.0 --port \$PORT &"; exit 1; }
curl -sf -m 5 "localhost:8000/hello?name=you" | grep -q '"you"' || { echo "hint: /hello?name=you should answer {\"hello\": \"you\"}"; exit 1; }
echo "Your API answers /health and /hello."
