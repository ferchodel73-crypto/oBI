// Agrega los permisos de micrófono a los proyectos nativos que genera Capacitor (se corre en GitHub Actions).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const man = 'android/app/src/main/AndroidManifest.xml';
if (existsSync(man)) {
  let s = readFileSync(man, 'utf8');
  if (!s.includes('RECORD_AUDIO')) {
    s = s.replace('<uses-permission android:name="android.permission.INTERNET" />',
      `<uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />`);
    writeFileSync(man, s);
  }
  console.log('Android: permisos de micrófono listos');
}
const plist = 'ios/App/App/Info.plist';
if (existsSync(plist)) {
  let s = readFileSync(plist, 'utf8');
  if (!s.includes('NSMicrophoneUsageDescription')) {
    s = s.replace('<dict>', `<dict>
	<key>NSMicrophoneUsageDescription</key>
	<string>OBI usa el micrófono para el afinador: escucha tu guitarra y te dice si cada cuerda está alta o baja. El audio no se graba ni se envía.</string>`);
    writeFileSync(plist, s);
  }
  console.log('iOS: permiso de micrófono listo');
}
