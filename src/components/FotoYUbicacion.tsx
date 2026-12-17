import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { elegirDeGaleria, tomarFoto, type ResultadoFoto } from '@/nativo/camara';
import { formatoCoordenadas, obtenerUbicacion, type Ubicacion } from '@/nativo/ubicacion';

type Props = {
  fotoUri: string | null;
  onFoto: (uri: string | null) => void;
  ubicacion: Ubicacion | null;
  onUbicacion: (ubicacion: Ubicacion | null) => void;
  onError: (mensaje: string) => void;
};

export function FotoYUbicacion({
  fotoUri,
  onFoto,
  ubicacion,
  onUbicacion,
  onError,
}: Props) {
  const [buscandoGps, setBuscandoGps] = useState(false);

  async function usarFoto(accion: () => Promise<ResultadoFoto>) {
    try {
      const resultado = await accion();
      if (resultado === null) return;
      if ('error' in resultado) {
        onError(resultado.error);
        return;
      }
      onFoto(resultado.uri);
    } catch {
      onError('No se pudo abrir la cámara o la galería.');
    }
  }

  async function usarUbicacion() {
    setBuscandoGps(true);
    try {
      const resultado = await obtenerUbicacion();
      if ('error' in resultado) {
        onError(resultado.error);
        return;
      }
      onUbicacion(resultado.ubicacion);
    } catch {
      onError('No se pudo obtener la ubicación.');
    } finally {
      setBuscandoGps(false);
    }
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.fila}>
        <Pressable
          accessibilityRole="button"
          style={styles.boton}
          onPress={() => void usarFoto(tomarFoto)}
        >
          <Text style={styles.textoBoton}>📷 Cámara</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={styles.boton}
          onPress={() => void usarFoto(elegirDeGaleria)}
        >
          <Text style={styles.textoBoton}>🖼️ Galería</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={styles.boton}
          onPress={() => void usarUbicacion()}
          disabled={buscandoGps}
        >
          {buscandoGps ? (
            <ActivityIndicator color={Colores.primario} />
          ) : (
            <Text style={styles.textoBoton}>📍 Ubicación</Text>
          )}
        </Pressable>
      </View>

      {fotoUri && (
        <View style={styles.vistaPrevia}>
          <Image
            source={{ uri: fotoUri }}
            style={styles.foto}
            accessibilityLabel="Foto del reporte"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quitar foto"
            onPress={() => onFoto(null)}
            style={styles.quitar}
          >
            <Text style={styles.textoQuitar}>✕</Text>
          </Pressable>
        </View>
      )}

      {ubicacion && (
        <View style={styles.ubicacion}>
          <Text style={styles.textoUbicacion}>
            📍 {formatoCoordenadas(ubicacion.latitud, ubicacion.longitud)}
            {ubicacion.barrio ? ` · ${ubicacion.barrio}` : ''}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quitar ubicación"
            onPress={() => onUbicacion(null)}
          >
            <Text style={styles.textoQuitarUbicacion}>Quitar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 8 },
  fila: { flexDirection: 'row', gap: 8 },
  boton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colores.primario,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EDE7F8',
  },
  textoBoton: { color: Colores.primario, fontWeight: '600', fontSize: 13 },
  vistaPrevia: { position: 'relative', alignSelf: 'flex-start' },
  foto: { width: 160, height: 120, borderRadius: 10, backgroundColor: Colores.borde },
  quitar: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colores.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoQuitar: { color: '#FFFFFF', fontWeight: '700' },
  ubicacion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E8F7EE',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textoUbicacion: { color: Colores.texto, fontSize: 13, flex: 1 },
  textoQuitarUbicacion: { color: Colores.error, fontWeight: '700' },
});
