DAILYFUEL - READY PROJECT WITH www FOLDER

This ZIP already contains the required www folder and all six web app files.

PROJECT STRUCTURE
- www/index.html
- www/style.css
- www/app.js
- www/manifest.json
- www/sw.js
- www/icon.svg
- package.json
- capacitor.config.json

NEXT STEPS IN VS CODE (open this extracted advanced-calorie-counter folder):
1. Open Terminal > New Terminal.
2. Run: npm install
3. Run: npx cap add android
4. Run: npx cap sync android

Note: Building the APK locally requires Android Studio and Android SDK. On a 4 GB RAM laptop, use a cloud build workflow instead of installing Android Studio. Do not run npx cap add android more than once if an android folder already exists.
