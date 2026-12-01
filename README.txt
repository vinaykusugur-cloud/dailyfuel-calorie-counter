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


STEP COUNTER UPDATE
- The app now includes a phone-sensor step counter, a default 10,000-step goal, editable step goal, progress bar, and a 7-day local history.
- Capacitor 7 uses @capgo/capacitor-pedometer 7.x.
- Run: npm install
- Run: npm run build
- Run: node ./node_modules/@capacitor/cli/bin/capacitor sync android
- Build the APK with the included GitHub Actions workflow.
- Android 10+ asks for Activity Recognition permission. The phone must contain a supported step-counter sensor.
- Android step updates may pause while the app is in the background; the app stores received counts locally on this device.


NOTIFICATIONS
Open DailyFuel Settings and tap Enable notifications. Allow notifications in Android when prompted. DailyFuel sends a notification when your GPS-estimated step count reaches your daily step goal. It does not send background location or automatic daily reminder notifications.
