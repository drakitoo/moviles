import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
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

import { ReporteItem } from '@/components/ReporteItem';
import { FotoYUbicacion } from '@/components/FotoYUbicacion';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import {
  CATEGORIAS,
  cambiarEstado,
  contarPendientes,
  crearReporte,
  eliminarReporte,
  listarReportes,
  validarReporte,
  type Categoria,
  type NuevoReporte,
  type Reporte,
} from '@/db/reportes';
import { borrarFoto, guardarFotoPermanente } from '@/nativo/camara';
import { notificarReporteGuardado } from '@/nativo/notificaciones';
import type { Ubicacion } from '@/nativo/ubicacion';
import { obtenerPerfil } from '@/storage/perfil';
import { confirmar } from '@/utils/confirmar';

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const usuarioId = usuario?.id;
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [barrio, setBarrio] = useState('');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (usuarioId === undefined) return;
    setCargando(true);
    try {
      const [lista, perfil] = await Promise.all([
        listarReportes(db, usuarioId),
        obtenerPerfil(usuarioId),
      ]);
      setReportes(lista);
      setBarrio((actual) => actual || perfil.barrio);
      setMensajeError(null);
    } catch {
      setMensajeError('No se pudieron cargar los reportes. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  }, [db, usuarioId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar])
  );

  async function guardar() {
    if (!categoria) {
      setMensajeError('Elige una categoría.');
      return;
    }

    const datos: NuevoReporte = {
      titulo,
      categoria,
      barrio,
      fotoUri: null,
      latitud: ubicacion?.latitud ?? null,
      longitud: ubicacion?.longitud ?? null,
    };
    const error = validarReporte(datos);
    if (error) {
      setMensajeError(error);
      return;
    }
    if (usuarioId === undefined) {
      setMensajeError('Inicia sesión para crear un reporte.');
      return;
    }

    setGuardando(true);
    setMensajeError(null);
    let fotoGuardada: string | null = null;
    try {
      fotoGuardada = fotoUri ? await guardarFotoPermanente(fotoUri) : null;
      await crearReporte(db, usuarioId, { ...datos, fotoUri: fotoGuardada });
    } catch {
      setGuardando(false);
      let mensaje = 'No se pudo guardar el reporte. Intenta de nuevo.';
      if (fotoGuardada) {
        try {
          borrarFoto(fotoGuardada);
        } catch {
          mensaje += ' No se pudo eliminar el archivo de la foto.';
        }
      }
      setMensajeError(mensaje);
      return;
    }

    setTitulo('');
    setCategoria(null);
    setFotoUri(null);
    setUbicacion(null);
    await cargar();
    try {
      await notificarReporteGuardado(titulo.trim(), await contarPendientes(db, usuarioId));
    } catch {
      setMensajeError('El reporte se guardó, pero no se pudo mostrar la notificación.');
    } finally {
      setGuardando(false);
    }
  }

  async function alternar(reporte: Reporte) {
    if (usuarioId === undefined) return;
    setMensajeError(null);
    try {
      await cambiarEstado(db, usuarioId, reporte.id, !reporte.resuelto);
      await cargar();
    } catch {
      setMensajeError('No se pudo actualizar el reporte. Intenta de nuevo.');
    }
  }

  function confirmarEliminar(reporte: Reporte) {
    if (usuarioId === undefined) return;
    confirmar(
      'Eliminar reporte',
      `¿Eliminar "${reporte.titulo}"?`,
      'Eliminar',
      async () => {
        setMensajeError(null);
        try {
          await eliminarReporte(db, usuarioId, reporte.id);
          await cargar();
          if (reporte.foto_uri) {
            try {
              borrarFoto(reporte.foto_uri);
            } catch {
              setMensajeError('El reporte se eliminó, pero no se pudo borrar su archivo de foto.');
            }
          }
        } catch {
          setMensajeError('No se pudo eliminar el reporte. Intenta de nuevo.');
        }
      }
    );
  }

  if (usuarioId === undefined) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <FlatList
        data={reportes}
        keyExtractor={(reporte) => reporte.id.toString()}
        renderItem={({ item }) => (
          <ReporteItem
            reporte={item}
            onCambiarEstado={(reporte) => void alternar(reporte)}
            onEliminar={confirmarEliminar}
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
                  const seleccionada = categoria === opcion.valor;
                  return (
                    <Pressable
                      key={opcion.valor}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: seleccionada }}
                      onPress={() => setCategoria(opcion.valor)}
                      style={[styles.chip, seleccionada && styles.chipSeleccionado]}
                    >
                      <Text style={[styles.textoChip, seleccionada && styles.textoChipSeleccionado]}>
                        {opcion.icono} {opcion.etiqueta}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <FotoYUbicacion
                fotoUri={fotoUri}
                onFoto={setFotoUri}
                ubicacion={ubicacion}
                onUbicacion={(nuevaUbicacion) => {
                  setUbicacion(nuevaUbicacion);
                  const barrioUbicacion = nuevaUbicacion?.barrio;
                  if (barrioUbicacion) setBarrio((actual) => actual || barrioUbicacion);
                }}
                onError={setMensajeError}
              />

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
                onPress={() => void guardar()}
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
