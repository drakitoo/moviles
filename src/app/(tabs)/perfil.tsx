import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import {
  PERFIL_VACIO,
  guardarPerfil,
  obtenerPerfil,
  validarPerfil,
  type Perfil,
} from '@/storage/perfil';
import { confirmar } from '@/utils/confirmar';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const usuarioId = usuario?.id;
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [mensaje, setMensaje] = useState<{ texto: string; ok: boolean } | null>(null);

  useEffect(() => {
    let activa = true;
    if (usuarioId === undefined) return;

    obtenerPerfil(usuarioId)
      .then((guardado) => {
        if (activa) setPerfil(guardado);
      })
      .catch(() => {
        if (activa) setMensaje({ texto: 'No se pudo cargar el perfil.', ok: false });
      });

    return () => {
      activa = false;
    };
  }, [usuarioId]);

  if (!usuario || usuarioId === undefined) return null;
  const idUsuario = usuarioId;

  async function guardar() {
    const error = validarPerfil(perfil);
    if (error) {
      setMensaje({ texto: error, ok: false });
      return;
    }

    try {
      await guardarPerfil(idUsuario, { barrio: perfil.barrio.trim() });
      setMensaje({ texto: 'Preferencias guardadas correctamente.', ok: true });
    } catch {
      setMensaje({ texto: 'No se pudieron guardar las preferencias.', ok: false });
    }
  }

  function salir() {
    confirmar(
      'Cerrar sesión',
      '¿Quieres salir de tu cuenta en este teléfono?',
      'Salir',
      async () => {
        try {
          await cerrarSesion();
        } catch {
          setMensaje({ texto: 'No se pudo cerrar la sesión. Intenta de nuevo.', ok: false });
        }
      }
    );
  }

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.saludo}>
        <Text style={styles.textoSaludo}>Hola, {usuario.nombre} 👋</Text>
        <Text style={styles.subtexto}>{usuario.correo}</Text>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.titulo}>🔐 Tu sesión</Text>
        <Text style={styles.detalle}>
          Tu contraseña no se guarda: solo su hash con sal. El token de sesión está en SecureStore y
          vence en 7 días.
        </Text>
      </View>

      <Text style={styles.etiqueta}>Barrio (se usará por defecto en tus reportes)</Text>
      <TextInput
        accessibilityLabel="Barrio"
        autoCapitalize="words"
        style={styles.input}
        value={perfil.barrio}
        onChangeText={(barrio) => {
          setPerfil({ barrio });
          setMensaje(null);
        }}
        placeholder="Ej.: El Vecino"
      />

      {mensaje && (
        <Text accessibilityRole="alert" style={{ color: mensaje.ok ? Colores.exito : Colores.error }}>
          {mensaje.texto}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        style={styles.botonGuardar}
        onPress={() => void guardar()}
      >
        <Text style={styles.textoGuardar}>Guardar preferencias</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={styles.botonSalir} onPress={salir}>
        <Text style={styles.textoSalir}>Cerrar sesión</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: Colores.fondo, padding: 16 },
  contenido: { gap: 12, paddingBottom: 32 },
  saludo: { backgroundColor: Colores.primario, borderRadius: 14, padding: 16 },
  textoSaludo: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  subtexto: { color: Colores.acento, marginTop: 4, fontSize: 14 },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colores.borde,
    gap: 4,
  },
  titulo: { color: Colores.texto, fontWeight: '700', fontSize: 15 },
  detalle: { color: Colores.textoSuave, fontSize: 13, lineHeight: 19 },
  etiqueta: { color: Colores.texto, fontWeight: '600' },
  input: {
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: Colores.texto,
  },
  botonGuardar: {
    backgroundColor: Colores.acento,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  textoGuardar: { color: Colores.primario, fontWeight: '700', fontSize: 15 },
  botonSalir: {
    borderWidth: 1,
    borderColor: Colores.error,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  textoSalir: { color: Colores.error, fontWeight: '700' },
});
