import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// SecureStore guarda el token cifrado con el llavero del sistema (Keychain / Keystore).
// Las claves solo admiten letras, números, ".", "-" y "_".
const CLAVE_TOKEN = 'ecoreporte_token';

// En el navegador no existe SecureStore: usamos localStorage SOLO para poder hacer la demo.
const esWeb = Platform.OS === 'web';

export async function guardarToken(token: string): Promise<void> {
  if (esWeb) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(CLAVE_TOKEN, token);
    return;
  }
  await SecureStore.setItemAsync(CLAVE_TOKEN, token);
}

export async function leerToken(): Promise<string | null> {
  if (esWeb) {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(CLAVE_TOKEN);
  }
  return await SecureStore.getItemAsync(CLAVE_TOKEN);
}

export async function borrarToken(): Promise<void> {
  if (esWeb) {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(CLAVE_TOKEN);
    return;
  }
  await SecureStore.deleteItemAsync(CLAVE_TOKEN);
}