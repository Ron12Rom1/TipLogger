#!/usr/bin/env bash
# Optional Windows installer. Asks before installing Node.js or Android Studio.
set -u
cd "$(dirname "$0")/.."

if ! command -v winget >/dev/null 2>&1; then
  echo "This helper uses winget and is intended for Windows."
  echo "Install missing software manually, then run: bash Scripts/check-deps.sh"
  exit 1
fi

ask_install() {
  local label="$1" package_id="$2" answer
  echo
  read -r -p "Install $label using winget? [y/N] " answer
  case "$answer" in
    y|Y|yes|YES) winget install --exact --id "$package_id" --interactive ;;
    *) echo "Skipped $label." ;;
  esac
}

echo "Optional dependency installer - confirmation required for each install."
if ! command -v node >/dev/null 2>&1; then
  ask_install "Node.js LTS" "OpenJS.NodeJS.LTS"
else
  major="$(node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || echo 0)"
  [ "$major" -ge 24 ] || ask_install "Node.js LTS" "OpenJS.NodeJS.LTS"
fi

if [ ! -d "/c/Program Files/Android/Android Studio" ]; then
  ask_install "Android Studio" "Google.AndroidStudio"
else
  echo "Android Studio detected; skipping."
fi

echo
echo "Install an Android SDK in Android Studio > SDK Manager."
echo "Then run: bash Scripts/check-deps.sh"
