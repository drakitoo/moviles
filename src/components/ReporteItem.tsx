import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { CATEGORIAS, type Reporte } from '@/db/reportes';
import { formatoCoordenadas } from '@/nativo/ubicacion';

type Props = {
  reporte: Reporte;
  onCambiarEstado: (reporte: Reporte) => void;
  onEliminar: (reporte: Reporte) => void;
};

export function ReporteItem({ reporte, onCambiarEstado, onEliminar }: Props) {
  const resuelto = reporte.resuelto;
  const categoria = CATEGORIAS.find((item) => item.valor === reporte.categoria);
  const coordenadas =
    reporte.latitud !== null && reporte.longitud !== null
      ? formatoCoordenadas(reporte.latitud, reporte.longitud)
      : null;

  return (
    <View style={styles.tarjeta}>
      {reporte.foto_uri ? (
        <Image
          source={{ uri: reporte.foto_uri }}
          style={styles.miniatura}
          accessibilityLabel="Foto del reporte"
        />
      ) : (
        <Text style={styles.icono} accessibilityLabel={categoria?.etiqueta ?? 'Reporte'}>
          {categoria?.icono ?? '📍'}
        </Text>
      )}
      <View style={styles.detalle}>
        <Text style={[styles.titulo, resuelto && styles.tituloResuelto]}>{reporte.titulo}</Text>
        <Text style={styles.subtitulo}>
          {categoria?.etiqueta ?? reporte.categoria} · {reporte.barrio}
        </Text>
        {coordenadas && <Text style={styles.coordenadas}>📍 {coordenadas}</Text>}
      </View>
      <View style={styles.acciones}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resuelto ? 'Marcar como pendiente' : 'Marcar como resuelto'}
          onPress={() => onCambiarEstado(reporte)}
          style={({ pressed }) => [styles.boton, styles.botonEstado, pressed && styles.presionado]}
        >
          <Text style={styles.textoBoton}>{resuelto ? '↩' : '✓'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Eliminar reporte"
          onPress={() => onEliminar(reporte)}
          style={({ pressed }) => [styles.boton, styles.botonEliminar, pressed && styles.presionado]}
        >
          <Text style={styles.textoBoton}>×</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    alignItems: 'center',
    backgroundColor: Colores.tarjeta,
    borderColor: Colores.borde,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
    padding: 14,
  },
  icono: {
    fontSize: 24,
  },
  miniatura: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: Colores.borde,
  },
  detalle: {
    flex: 1,
    gap: 4,
  },
  titulo: {
    color: Colores.texto,
    fontSize: 16,
    fontWeight: '600',
  },
  tituloResuelto: {
    color: Colores.textoSuave,
    textDecorationLine: 'line-through',
  },
  subtitulo: {
    color: Colores.textoSuave,
    fontSize: 13,
  },
  coordenadas: {
    color: Colores.textoSuave,
    fontSize: 12,
  },
  acciones: {
    flexDirection: 'row',
    gap: 8,
  },
  boton: {
    alignItems: 'center',
    borderRadius: 20,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  botonEstado: {
    backgroundColor: '#DCFCE7',
  },
  botonEliminar: {
    backgroundColor: '#FEE2E2',
  },
  textoBoton: {
    color: Colores.texto,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 26,
  },
  presionado: {
    opacity: 0.65,
  },
});
