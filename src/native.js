import {NativeModules, PermissionsAndroid, Platform} from 'react-native';

const N = NativeModules.PlantNative;

export const shareText = (title, text) => N.shareText(title, text);
export const shareCsv = (name, rows) =>
  N.shareCsv(name, rows.map(r => r.map(v => {
    const s = String(v ?? '');
    return '"' + (/^[=+@]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"';
  }).join(',')).join('\r\n'));
/** Opens the phone's print dialog (includes Save as PDF). head: [string], rows: [[value]] */
export function printTable(title, head, rows) {
  const e = v => String(v ?? '').replace(/[&<>]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[ch]));
  N.printHtml(title, `<style>body{font-family:sans-serif}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #ccc;padding:5px;text-align:left}</style><h2>${e(title)}</h2><table><tr>${head.map(h => `<th>${e(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</table>`);
}
export const speak = (text, lang) => N.speak(text, lang);
/** Resolves a file:// uri of the downscaled photo, or null if cancelled. */
export const takePhoto = () => N.takePhoto();
/** Reads a text file picked with @react-native-documents/picker. */
export const readText = uri => N.readText(uri);
/** iOS moves the app's folder on every update, so a saved photo path is rebuilt from its file name. */
export const photoUri = uri => (Platform.OS === 'ios' && /\/photo-\d+\.jpg$/.test(uri) ? N.documentsUri + uri.split('/').pop() : uri);
export const getLock = () => N.getLock();
export const setLock = on => N.setLock(on);
export const unlock = () => N.unlock();

/** Resolves {lat,lng,acc} or null. */
export async function getLocation() {
  // iOS asks for permission inside the native module
  if (Platform.OS === 'android') {
    const res = await PermissionsAndroid.requestMultiple(['android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION']);
    if (!Object.values(res).includes('granted')) return null;
  }
  return N.getLocation().catch(() => null);
}
