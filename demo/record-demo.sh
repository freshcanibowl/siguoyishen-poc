#!/usr/bin/env bash
# 四高一肾 POC — one-command demo video recorder
# Usage:  bash demo/record-demo.sh
# What it does (fully automatic, ~2 minutes):
#   1. Starts the local server (port 8642) if not running
#   2. Opens Chrome with the demo (CDP debugging enabled)
#   3. Starts ffmpeg screen recording (fragmented MP4, safe to interrupt)
#   4. Runs the scripted 7-step walkthrough via DevTools protocol
#   5. Stops recording, remuxes to demo/demo-final.mp4
# IMPORTANT: keep this window in the background; don't switch apps until it prints DONE.
set -e
cd "$(dirname "$0")/.."

echo "[1/5] local server..."
curl -s -o /dev/null http://127.0.0.1:8642/index.html || (python -m http.server 8642 --bind 127.0.0.1 > server.log 2>&1 & sleep 2)

echo "[2/5] chrome with demo..."
taskkill //IM chrome.exe //F >/dev/null 2>&1 || true; sleep 1
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\Users\Asus\chrome-demo-profile" --no-first-run --no-default-browser-check --start-maximized "http://127.0.0.1:8642/index.html"
sleep 6

echo "[3/5] recording (fragmented mp4)..."
taskkill //IM ffmpeg.exe //F >/dev/null 2>&1 || true; sleep 1
rm -f demo/demo-recording.mp4
ffmpeg -y -f gdigrab -framerate 30 -i desktop -c:v libx264 -preset ultrafast -crf 23 -pix_fmt yuv420p -movflags +faststart -frag_duration 1000000 demo/demo-recording.mp4 > demo/ffmpeg.log 2>&1 &
sleep 3

echo "[4/5] running the 7-step walkthrough (please don't touch mouse/keyboard)..."
node demo/run-demo.js

echo "[5/5] finalizing..."
sleep 3; taskkill //IM ffmpeg.exe //F >/dev/null 2>&1; sleep 2
ffmpeg -y -i demo/demo-recording.mp4 -c copy demo/demo-final.mp4 2>/dev/null || cp demo/demo-recording.mp4 demo/demo-final.mp4
ls -la demo/demo-final.mp4
echo "DONE — video at demo/demo-final.mp4 (upload to YouTube unlisted / Google Drive)"
