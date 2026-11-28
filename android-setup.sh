#!/usr/bin/env bash
# 四高一肾 POC — Android wrapper via Capacitor
# Follows cap-go/capacitor-best-practices baseline (Capacitor 8 stable):
#   - keep @capacitor/core, cli, android on ONE major
#   - webDir = www (copied from web sources); never edit android/app/src/main/assets/public directly
#   - commit android/ (native project is source, not build output); never commit node_modules
#   - no dev server.url in release config
#
# Prereqs: Node 22+, JDK 17 (bundled with Android Studio at "C:\Program Files\Android\Android Studio\jbr"),
#          Android SDK (found at %LOCALAPPDATA%\Android\Sdk).
# Usage:
#   bash android-setup.sh install    # first time: deps + www + cap add android
#   bash android-setup.sh sync       # after editing web files: re-copy + cap sync
#   bash android-setup.sh build      # assemble debug APK via gradle (needs JAVA_HOME set)
#   bash android-setup.sh open       # open Android Studio
set -e
MODE="${1:-sync}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
STUDIO_JBR="/c/Program Files/Android/Android Studio/jbr"

copy_web() {
  mkdir -p www
  cp index.html app.js manage.js knowledge.js manifest.json sw.js www/
mkdir -p www/styles
cp styles/app.css www/styles/
  cp -r icons www/icons
}

case "$MODE" in
  install)
    cd "$ROOT"
    [ -f package.json ] || npm init -y >/dev/null
    npm install @capacitor/core@8 @capacitor/cli@8 @capacitor/android@8
    copy_web
    [ -d android ] || npx cap add android
    npx cap sync android
    echo "OK — android/ project created. Next: bash android-setup.sh build  (or: open)"
    ;;
  sync)
    cd "$ROOT"
    copy_web
    npx cap sync android
    echo "OK — web assets synced into android project"
    ;;
  build)
    cd "$ROOT"
    copy_web
    npx cap sync android
    # Machine-specific notes (this Windows box):
    #   - Android Studio JBR is Java 25; Gradle 8.14.3 requires <= Java 21.
    #     Portable JDK 21 lives at C:\Users\Asus\.jdks\jdk-21.0.13.1+2
    #   - android/local.properties uses FORWARD slashes: sdk.dir=C:/Users/Asus/AppData/Local/Android/Sdk
    export JAVA_HOME="C:\\Users\\Asus\\.jdks\\jdk-21.0.13.1+2"
    cd android && ./gradlew assembleDebug
    echo "APK: android/app/build/outputs/apk/debug/app-debug.apk"
    ;;
  open)
    cd "$ROOT" && npx cap open android
    ;;
  *) echo "usage: android-setup.sh install|sync|build|open"; exit 1;;
esac
