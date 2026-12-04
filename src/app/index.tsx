import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { ReporteItem, type Reporte } from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';

const CATEGORIAS = ['Basura', 'Reciclaje', 'Agua', 'Áreas verdes'] as const;

type DatosReporte = {
  titulo: string;
  categoria: string;
  barrio: string;
};

function validarReporte(datos: DatosReporte): string | null {
  if (datos.titulo.trim().length < 4) return 'El título debe tener al menos 4 caracteres.';
  if (!datos.categoria) return 'Selecciona una categoría.';
  if (datos.barrio.trim().length < 2) return 'Ingresa el barrio del reporte.';
  return null;
}

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<string>('');
  const [barrio, setBarrio] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const filas = await db.getAllAsync<Reporte>(
        'SELECT id, titulo, categoria, barrio, resuelto, creado_en FROM reportes ORDER BY id DESC'
      );
      setReportes(filas);
      setMensajeError(null);
    } catch {
      setMensajeError('No se pudieron cargar los reportes. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar])
  );

  async function guardarReporte() {
    const datos = { titulo, categoria, barrio };
    const errorValidacion = validarReporte(datos);
    if (errorValidacion) {
      setMensajeError(errorValidacion);
      return;
    }

    setGuardando(true);
    setMensajeError(null);
    try {
      await db.runAsync(
        'INSERT INTO reportes (titulo, categoria, barrio, creado_en) VALUES (?, ?, ?, ?)',
        titulo.trim(),
        categoria,
        barrio.trim(),
        new Date().toISOString()
      );
      setTitulo('');
      await cargar();
    } catch {
      setMensajeError('No se pudo guardar el reporte. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(reporte: Reporte) {
    setMensajeError(null);
    try {
      await db.runAsync('UPDATE reportes SET resuelto = ? WHERE id = ?', reporte.resuelto ? 0 : 1, reporte.id);
      await cargar();
    } catch {
      setMensajeError('No se pudo actualizar el reporte. Intenta de nuevo.');
    }
  }

  async function eliminarReporte(id: number) {
    setMensajeError(null);
    try {
      await db.runAsync('DELETE FROM reportes WHERE id = ?', id);
      await cargar();
    } catch {
      setMensajeError('No se pudo eliminar el reporte. Intenta de nuevo.');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <FlatList
        data={reportes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ReporteItem
            reporte={item}
            onCambiarEstado={cambiarEstado}
            onEliminar={eliminarReporte}
          />
        )}
        contentContainerStyle={styles.lista}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text style={styles.tituloPagina}>Reportes ciudadanos</Text>
            <Text style={styles.descripcion}>
              Ayúdanos a cuidar Cuenca. Registra un problema de tu barrio.
            </Text>

            <View style={styles.formulario}>
              <Text style={styles.etiqueta}>¿Qué sucede?</Text>
              <TextInput
                accessibilityLabel="Título del reporte"
                onChangeText={setTitulo}
                placeholder="Ej. Basura acumulada en la esquina"
                placeholderTextColor={Colores.textoSuave}
                returnKeyType="next"
                style={styles.campo}
                value={titulo}
              />

              <Text style={styles.etiqueta}>Categoría</Text>
              <View style={styles.chips}>
                {CATEGORIAS.map((opcion) => {
                  const seleccionada = categoria === opcion;
                  return (
                    <Pressable
                      key={opcion}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: seleccionada }}
                      onPress={() => setCategoria(opcion)}
                      style={[styles.chip, seleccionada && styles.chipSeleccionado]}
                    >
                      <Text style={[styles.textoChip, seleccionada && styles.textoChipSeleccionado]}>
                        {opcion}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.etiqueta}>Barrio</Text>
              <TextInput
                accessibilityLabel="Barrio"
                onChangeText={setBarrio}
                placeholder="Ej. El Vergel"
                placeholderTextColor={Colores.textoSuave}
                returnKeyType="done"
                style={styles.campo}
                value={barrio}
              />

              {mensajeError && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {mensajeError}
                </Text>
              )}

              <Pressable
                accessibilityRole="button"
                disabled={guardando}
                onPress={guardarReporte}
                style={({ pressed }) => [
                  styles.botonGuardar,
                  (pressed || guardando) && styles.botonPresionado,
                ]}
              >
                {guardando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.textoBotonGuardar}>Crear reporte</Text>
                )}
              </Pressable>
            </View>

            <Text style={styles.tituloLista}>Reportes recientes</Text>
          </View>
        }
        ListEmptyComponent={
          cargando ? (
            <ActivityIndicator color={Colores.primario} style={styles.indicador} />
          ) : (
            <Text style={styles.vacio}>Todavía no hay reportes. ¡Crea el primero!</Text>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colores.fondo,
    flex: 1,
  },
  lista: {
    padding: 20,
    paddingBottom: 32,
  },
  tituloPagina: {
    color: Colores.primario,
    fontSize: 26,
    fontWeight: '700',
  },
  descripcion: {
    color: Colores.textoSuave,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
    marginTop: 6,
  },
  formulario: {
    backgroundColor: Colores.tarjeta,
    borderColor: Colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    marginBottom: 24,
    padding: 16,
  },
  etiqueta: {
    color: Colores.texto,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  campo: {
    backgroundColor: Colores.fondo,
    borderColor: Colores.borde,
    borderRadius: 10,
    borderWidth: 1,
    color: Colores.texto,
    fontSize: 15,
    minHeight: 46,
    paddingHorizontal: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: Colores.fondo,
    borderColor: Colores.borde,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  chipSeleccionado: {
    backgroundColor: Colores.primario,
    borderColor: Colores.primario,
  },
  textoChip: {
    color: Colores.textoSuave,
    fontSize: 13,
    fontWeight: '600',
  },
  textoChipSeleccionado: {
    color: '#FFFFFF',
  },
  error: {
    color: Colores.error,
    fontSize: 14,
  },
  botonGuardar: {
    alignItems: 'center',
    backgroundColor: Colores.primario,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 4,
  },
  botonPresionado: {
    opacity: 0.75,
  },
  textoBotonGuardar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  tituloLista: {
    color: Colores.primario,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  indicador: {
    marginTop: 12,
  },
  vacio: {
    color: Colores.textoSuave,
    fontSize: 15,
    paddingVertical: 16,
    textAlign: 'center',
  },
});
