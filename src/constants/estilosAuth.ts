import { StyleSheet } from 'react-native';

import { Colores } from './colores';

export const estilosAuth = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: Colores.primario },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 20 },
  cabecera: { alignItems: 'center', gap: 4 },
  logo: { fontSize: 44 },
  titulo: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  subtitulo: { color: Colores.acento, fontSize: 15 },
  tarjeta: { backgroundColor: Colores.fondo, borderRadius: 18, padding: 18, gap: 14 },
  error: { color: Colores.error, fontSize: 14 },
  boton: {
    backgroundColor: Colores.acento,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  botonInactivo: { opacity: 0.5 },
  textoBoton: { color: Colores.primario, fontWeight: '800', fontSize: 16 },
  enlace: { textAlign: 'center', color: Colores.primario, fontSize: 14, paddingVertical: 6 },
});