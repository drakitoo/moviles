import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';

export type Reporte = {
  id: number;
  titulo: string;
  categoria: string;
  barrio: string;
  resuelto: number;
  creado_en: string;
};

type Props = {
  reporte: Reporte;
  onCambiarEstado: (reporte: Reporte) => void;
  onEliminar: (id: number) => void;
};

const iconosCategoria: Record<string, string> = {
  Basura: '🗑️',
  Reciclaje: '♻️',
  Agua: '💧',
  'Áreas verdes': '🌳',
};

export function ReporteItem({ reporte, onCambiarEstado, onEliminar }: Props) {
  const resuelto = reporte.resuelto === 1;

  return (
    <View style={styles.tarjeta}>
      <Text style={styles.icono} accessibilityLabel={reporte.categoria}>
        {iconosCategoria[reporte.categoria] ?? '📍'}
      </Text>
      <View style={styles.detalle}>
        <Text style={[styles.titulo, resuelto && styles.tituloResuelto]}>{reporte.titulo}</Text>
        <Text style={styles.subtitulo}>
          {reporte.categoria} · {reporte.barrio}
        </Text>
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
          onPress={() => onEliminar(reporte.id)}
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
