import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colores } from '@/constants/colores';
import {
  guardarPerfil,
  obtenerPerfil,
  PERFIL_VACIO,
  validarPerfil,
  type Perfil,
} from '@/storage/perfil';

export default function PerfilScreen() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [esError, setEsError] = useState(false);

  useEffect(() => {
    let activa = true;

    async function cargarPerfil() {
      try {
        const guardado = await obtenerPerfil();
        if (activa) setPerfil(guardado);
      } catch {
        if (activa) {
          setEsError(true);
          setMensaje('No se pudo leer el perfil guardado.');
        }
      } finally {
        if (activa) setCargando(false);
      }
    }

    void cargarPerfil();
    return () => {
      activa = false;
    };
  }, []);

  function actualizar(campo: keyof Perfil, valor: string) {
    setPerfil((actual) => ({ ...actual, [campo]: valor }));
  }

  async function guardar() {
    const errorValidacion = validarPerfil(perfil);
    if (errorValidacion) {
      setEsError(true);
      setMensaje(errorValidacion);
      return;
    }

    setGuardando(true);
    setMensaje(null);
    try {
      await guardarPerfil({
        nombre: perfil.nombre.trim(),
        barrio: perfil.barrio.trim(),
        correo: perfil.correo.trim(),
      });
      setEsError(false);
      setMensaje('Perfil guardado correctamente.');
    } catch {
      setEsError(true);
      setMensaje('No se pudo guardar el perfil. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Mi perfil</Text>
        <Text style={styles.descripcion}>
          Tus datos nos ayudan a dar seguimiento a los reportes de tu comunidad.
        </Text>

        <View style={styles.formulario}>
          <Text style={styles.etiqueta}>Nombre</Text>
          <TextInput
            accessibilityLabel="Nombre"
            autoCapitalize="words"
            editable={!cargando}
            onChangeText={(valor) => actualizar('nombre', valor)}
            placeholder="Tu nombre"
            placeholderTextColor={Colores.textoSuave}
            style={styles.campo}
            value={perfil.nombre}
          />

          <Text style={styles.etiqueta}>Barrio</Text>
          <TextInput
            accessibilityLabel="Barrio"
            autoCapitalize="words"
            editable={!cargando}
            onChangeText={(valor) => actualizar('barrio', valor)}
            placeholder="Tu barrio"
            placeholderTextColor={Colores.textoSuave}
            style={styles.campo}
            value={perfil.barrio}
          />

          <Text style={styles.etiqueta}>Correo electrónico (opcional)</Text>
          <TextInput
            accessibilityLabel="Correo electrónico"
            autoCapitalize="none"
            editable={!cargando}
            keyboardType="email-address"
            onChangeText={(valor) => actualizar('correo', valor)}
            placeholder="nombre@ejemplo.com"
            placeholderTextColor={Colores.textoSuave}
            style={styles.campo}
            value={perfil.correo}
          />

          {mensaje && (
            <Text
              accessibilityRole="alert"
              style={[styles.mensaje, esError ? styles.mensajeError : styles.mensajeExito]}
            >
              {mensaje}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={cargando || guardando}
            onPress={guardar}
            style={({ pressed }) => [
              styles.boton,
              (pressed || cargando || guardando) && styles.botonPresionado,
            ]}
          >
            {cargando || guardando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.textoBoton}>Guardar perfil</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colores.fondo,
    flex: 1,
  },
  contenido: {
    flexGrow: 1,
    padding: 20,
  },
  titulo: {
    color: Colores.primario,
    fontSize: 26,
    fontWeight: '700',
  },
  descripcion: {
    color: Colores.textoSuave,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 22,
    marginTop: 6,
  },
  formulario: {
    backgroundColor: Colores.tarjeta,
    borderColor: Colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    padding: 16,
  },
  etiqueta: {
    color: Colores.texto,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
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
  mensaje: {
    fontSize: 14,
  },
  mensajeError: {
    color: Colores.error,
  },
  mensajeExito: {
    color: Colores.exito,
  },
  boton: {
    alignItems: 'center',
    backgroundColor: Colores.primario,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 8,
  },
  botonPresionado: {
    opacity: 0.75,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});