#!/usr/bin/env bash
# Read-only prerequisite check. Does not install or modify anything.
set -u
cd "$(dirname "$0")/.."

missing=0
ok()   { printf '[OK]      %s\n' "$1"; }
warn() { printf '[WARN]    %s\n' "$1"; }
bad()  { printf '[MISSING] %s\n          Fix: %s\n' "$1" "$2"; missing=$((missing+1)); }

echo "Android app blueprint - dependency check"
echo "========================================"

if command -v node >/dev/null 2>&1; then
  node_version="$(node -v)"
  node_major="$(node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || echo 0)"
  if [ "$node_major" -ge 24 ]; then ok "Node.js $node_version"
  else bad "Node.js 24+ (found $node_version)" "Install Node.js 24 LTS or newer from https://nodejs.org"; fi
else
  bad "Node.js" "Install Node.js 24 LTS or newer from https://nodejs.org"
fi

if command -v npm >/dev/null 2>&1; then ok "npm $(npm -v)"
else bad "npm" "Reinstall Node.js; npm is included with it"; fi

sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$sdk" ]; then
  for p in "$HOME/AppData/Local/Android/Sdk" "/c/Users/${USERNAME:-}/AppData/Local/Android/Sdk" "$HOME/Android/Sdk" "$HOME/Library/Android/sdk"; do
    if [ -d "$p" ]; then sdk="$p"; break; fi
  done
fi
if [ -n "$sdk" ] && [ -d "$sdk" ]; then
  ok "Android SDK: $sdk"
  [ -d "$sdk/platform-tools" ] && ok "Android SDK Platform-Tools" || warn "Install Platform-Tools in Android Studio > SDK Manager > SDK Tools"
  if [ -d "$sdk/platforms" ] && find "$sdk/platforms" -maxdepth 1 -type d -name 'android-*' | grep -q .; then
    ok "Android SDK platform installed"
  else
    bad "Android SDK platform" "Android Studio > Tools > SDK Manager > SDK Platforms"
  fi
else
  bad "Android SDK" "Open Android Studio > SDK Manager, install an SDK, and set ANDROID_HOME to its location"
fi

java_cmd=""
if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/java" ]; then java_cmd="$JAVA_HOME/bin/java"
elif command -v java >/dev/null 2>&1; then java_cmd="$(command -v java)"; fi
if [ -n "$java_cmd" ]; then
  java_version="$("$java_cmd" -version 2>&1 | sed -n 's/.*version "\([0-9][0-9]*\).*/\1/p' | head -n 1)"
  if [ "${java_version:-0}" -ge 21 ]; then ok "Java $java_version"
  else bad "Java 21+ (found ${java_version:-unknown})" "Use Android Studio's bundled JDK (jbr) or install JDK 21+"; fi
else
  bad "Java 21+" "Use Android Studio's bundled JDK (jbr) or install JDK 21+"
fi

studio_found=0
case "$(uname -s)" in
  MINGW*|MSYS*)
    for p in "/c/Program Files/Android/Android Studio" "/d/Program Files/Android/Android Studio" "$LOCALAPPDATA/Programs/Android Studio"; do
      [ -d "$p" ] && studio_found=1
    done ;;
  Darwin) [ -d "/Applications/Android Studio.app" ] && studio_found=1 ;;
  *) [ -d "/opt/android-studio" ] && studio_found=1; [ -d "$HOME/android-studio" ] && studio_found=1 ;;
esac
if [ "$studio_found" -eq 1 ]; then ok "Android Studio detected"
else warn "Android Studio was not detected automatically; if installed elsewhere this warning can be ignored."; fi

echo
if [ "$missing" -eq 0 ]; then
  echo "Result: no required dependencies are missing."
else
  echo "Result: $missing required item(s) need attention."
  exit 1
fi
