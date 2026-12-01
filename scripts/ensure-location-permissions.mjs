import fs from 'node:fs';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(manifestPath)) {
  console.error(`Android manifest not found: ${manifestPath}. Run npx cap add android first.`);
  process.exit(1);
}
let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION'
];
for (const permission of permissions) {
  const tag = `<uses-permission android:name="${permission}" />`;
  if (!xml.includes(permission)) {
    xml = xml.replace('<application', `    ${tag}\n    <application`);
  }
}
fs.writeFileSync(manifestPath, xml);
console.log('DailyFuel location permissions are present in AndroidManifest.xml');
