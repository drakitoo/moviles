import { Alert, Platform } from 'react-native';

export function confirmar(
  titulo: string,
  mensaje: string,
  textoConfirmar: string,
  accionConfirmar: () => void | Promise<void>
): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${titulo}\n\n${mensaje}`)) {
      void accionConfirmar();
    }
    return;
  }

  Alert.alert(titulo, mensaje, [
    { text: 'Cancelar', style: 'cancel' },
    { text: textoConfirmar, style: 'destructive', onPress: () => void accionConfirmar() },
  ]);
}