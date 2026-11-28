#!/usr/bin/env bash
# 四高一肾 POC — Android wrapper via Capacitor (one-time setup, then repeatable sync)
# Prereqs: Node 18+, JDK 17, Android Studio (with SDK) on this machine.
# Usage:  bash android-setup.sh install   # first time
#         bash android-setup.sh sync      # after editing web files
#         bash android-setup.sh open      # open Android Studio
set -e
MODE="${1:-sync}"
case "$MODE" in
  install)
    npm init -y >/dev/null
    npm install @capacitor/core @capacitor/cli @capacitor/android
    mkdir -p www
    cp index.html app.js knowledge.js manifest.json sw.js www/
    cp -r icons www/icons
    npx cap add android
    npx cap copy
    echo "OK — now: bash android-setup.sh open  → Build > Build APK(s) in Android Studio"
    ;;
  sync)
    mkdir -p www
    cp index.html app.js knowledge.js manifest.json sw.js www/
    cp -r icons www/icons
    npx cap copy
    echo "OK — web assets synced into android project"
    ;;
  open)
    npx cap open android
    ;;
  *) echo "usage: android-setup.sh install|sync|open"; exit 1;;
esac
