
#!/usr/bin/env bash
# Configurable Android APK Builder
# Usage:
#   bash build-android.sh
#   bash build-android.sh apk

CONFIG_FILE="./app-config.sh"

set -euo pipefail
cd "$(dirname "$0")"

# -------------------------------------
# Load configuration
# -------------------------------------

if [ ! -f Scripts/app-config.sh ]; then
    echo "[ERROR] app-config.sh is missing."
    exit 1
fi

source ./Scripts/app-config.sh

# Validate required settings
: "${APP_NAME:?APP_NAME is missing}"
: "${APP_ID:?APP_ID is missing}"
: "${APP_ICON:?APP_ICON is missing}"

if [ ! -f "$APP_ICON" ]; then
    echo "[ERROR] App icon not found: $APP_ICON"
    exit 1
fi

echo "================================"
echo "       ANDROID APP BUILDER"
echo "================================"
echo "App:     $APP_NAME"
echo "ID:      $APP_ID"
echo "Version: $APP_VERSION"
echo "================================"

CONFIG_FILE="./Scripts/app-config.sh"

# Check that the config file exists
if [[ ! -f "$CONFIG_FILE" ]]; then
    echo "[ERROR] app-config.sh not found!"
    exit 1
fi

# Load current configuration
source "$CONFIG_FILE"

echo "Current version: $APP_VERSION"
echo

# Ask for new version
read -rp "Enter the new version: " NEW_VERSION



# Don't continue if empty
if [[ -z "$NEW_VERSION" ]]; then
    echo "Version not changed. Keeping $APP_VERSION"
    NEW_VERSION="$APP_VERSION"
else echo "[OK] Version updated to $NEW_VERSION"
fi

# Update app-config.sh
sed -i "s|^APP_VERSION=.*|APP_VERSION=\"$NEW_VERSION\"|" "$CONFIG_FILE"
echo "Staring build"
echo 

# Enter the version number into the HTML
sed -i "s|><small id=\"appVersion\">[^<]*</small>|><small id=\"appVersion\">$NEW_VERSION</small>|" www/index.html

# -------------------------------------
# Check Node.js
# -------------------------------------

if ! command -v node >/dev/null 2>&1; then
    echo "[ERROR] Node.js is not installed."
    exit 1
fi

NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')

if [ "$NODE_MAJOR" -lt 24 ]; then
    echo "[ERROR] Node.js 24 or newer is required."
    exit 1
fi

echo "[OK] Node.js $(node -v)"

# -------------------------------------
# Check website
# -------------------------------------

if [ ! -f www/index.html ]; then
    echo "[ERROR] www/index.html is missing."
    exit 1
fi

echo "[OK] Website files found."

# -------------------------------------
# Bundle Capacitor backup plugins
# -------------------------------------

echo "[INFO] Preparing backup and share plugins..."
npx esbuild Scripts/capacitor-plugins.js --bundle --format=iife --target=es2020 --outfile=www/capacitor-plugins.js



# -------------------------------------
# Java check
# -------------------------------------

JAVA_HOME="/c/Program Files/Eclipse Adoptium/jdk-25.0.5.10002-hotspot"
export JAVA_HOME
export PATH="$JAVA_HOME/bin:$PATH"
hash -r

if ! command -v java >/dev/null 2>&1; then
    echo "[ERROR] Java is not installed."
    exit 1
fi

echo "[OK] Java version:"
java -version
# -------------------------------------
# Prepare npm
# -------------------------------------

if [ ! -f package.json ]; then
    npm init -y >/dev/null
fi

echo "[INFO] Installing Capacitor..."

npm install @capacitor/core@9 @capacitor/android@9 @capacitor/app@9 @capacitor/filesystem@9 @capacitor/share@9
npm install -D @capacitor/cli@9 @capacitor/assets esbuild

# ask if continue (used if there are critical errors with nude modules)
# read -rp "Do you want to continue? (Y/n): " choice
choice="${choice:-y}"

if [[ ! "$choice" =~ ^[Yy]$ ]]; then
    echo "[INFO] Build cancelled."
    exit 0
fi
# -------------------------------------
# Prepare icon
# -------------------------------------

mkdir -p assets

if [ "$APP_ICON" != "assets/icon.png" ]; then
    cp "$APP_ICON" assets/icon.png
fi

echo "[INFO] Generating Android launcher icons..."
npx capacitor-assets generate --android

# -------------------------------------
# Capacitor configuration
# -------------------------------------

cat > capacitor.config.json <<EOF
{
  "appId": "$APP_ID",
  "appName": "$APP_NAME",
  "webDir": "www"
}
EOF

# -------------------------------------
# Android project
# -------------------------------------


if [ ! -d android ]; then
    echo "[INFO] Creating Android project..."
    npx cap add android
else
    echo "[INFO] Existing Android project detected."
fi

# -------------------------------------
# Sync
# -------------------------------------

echo "[INFO] Syncing Android project..."
npx cap sync android

# Remove icon from android forced splash screen
echo "Removing app icon from Android's forced splash screen..."
sed -i 's|<item name="android:background">@drawable/splash</item>|<item name="windowSplashScreenBackground">#000000</item><item name="windowSplashScreenAnimatedIcon">@android:color/transparent</item><item name="android:windowBackground">@android:color/black</item>|' android/app/src/main/res/values/styles.xml
grep -q windowSplashScreenBackground android/app/src/main/res/values/styles.xml || echo "[WARNING] Splash style was not changed."
echo "[OK]"
# -------------------------------------
# Build
# -------------------------------------

if [ "${1:-}" = "apk" ]; then

    echo "[INFO] Building APK..."

    (
        cd android
        ./gradlew assembleDebug
    )

    APK="android/app/build/outputs/apk/debug/app-debug.apk"

    if [ -f "$APK" ]; then
        echo ""
        echo "[SUCCESS] APK built!"
        echo "Location: $APK"
        cp $APK app-debug.apk
        echo "Copy created in ./app-debug.apk"
    else
        echo "[ERROR] APK was not found."
        exit 1
    fi

elif [ -z "${1:-}" ]; then

    echo "[INFO] Opening Android Studio..."
    npx cap open android

else

    echo "[ERROR] Unknown argument: $1"
    echo "Usage: bash build-android.sh [apk]"
    exit 1

fi
