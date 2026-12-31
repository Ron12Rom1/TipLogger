Japanika native backup patch

Files to copy into your project root:
- build-android.sh             (replace your existing build script)
- package.json                 (replace your existing package.json)
- Scripts/capacitor-plugins.js (new file)
- www/app.js                   (replace)
- www/index.html               (replace)

www/style.css is included unchanged for convenience.

Then run your usual build command:
  bash build-android.sh apk

The build script installs @capacitor/filesystem and @capacitor/share,
bundles their JavaScript registration with esbuild, and then runs
Capacitor sync/build. Do not just copy app.js: the plugin bundle and
script include are required for Android.

No shift logic or styling was intentionally changed.
