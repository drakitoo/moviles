import { Link } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { Campo } from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { estilosAuth as styles } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';
import { REGLAS_CONTRASENA, validarRegistro } from '@/seguridad/validacion';

export default function RegistroScreen() {
  const { registrar } = useSesion();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (actualizar: (valor: string) => void) => (valor: string) => {
    actualizar(valor);
    setError(null);
  };

  async function crearCuenta() {
    const datos = { nombre, correo, contrasena, confirmacion };
    const problema = validarRegistro(datos);
    if (problema) {
      setError(problema);
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      await registrar(datos, barrio);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear la cuenta. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.fondo}
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cabecera}>
          <Text style={styles.logo}>🌱</Text>
          <Text style={styles.titulo}>Crear cuenta</Text>
          <Text style={styles.subtitulo}>Tus reportes quedarán a tu nombre</Text>
        </View>

        <View style={styles.tarjeta}>
          <Campo
            etiqueta="Nombre"
            value={nombre}
            onChangeText={cambiar(setNombre)}
            placeholder="Tu nombre"
            autoComplete="name"
          />
          <Campo
            etiqueta="Correo"
            value={correo}
            onChangeText={cambiar(setCorreo)}
            placeholder="nombre@correo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Campo
            etiqueta="Barrio (opcional)"
            value={barrio}
            onChangeText={cambiar(setBarrio)}
            placeholder="Ej.: El Vecino"
            autoCapitalize="words"
          />
          <Campo
            etiqueta="Contraseña"
            esContrasena
            value={contrasena}
            onChangeText={cambiar(setContrasena)}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
          />

          <View accessibilityLabel="Requisitos de contraseña" style={{ gap: 2 }}>
            {REGLAS_CONTRASENA.map((regla) => {
              const cumple = regla.cumple(contrasena);
              return (
                <Text
                  key={regla.texto}
                  style={{ color: cumple ? Colores.exito : Colores.textoSuave, fontSize: 13 }}
                >
                  {cumple ? '✓' : '○'} {regla.texto}
                </Text>
              );
            })}
          </View>

          <Campo
            etiqueta="Repite la contraseña"
            esContrasena
            value={confirmacion}
            onChangeText={cambiar(setConfirmacion)}
            placeholder="Igual a la anterior"
            autoComplete="new-password"
          />

          {error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            style={[styles.boton, enviando && styles.botonInactivo]}
            onPress={crearCuenta}
            disabled={enviando}
          >
            <Text style={styles.textoBoton}>{enviando ? 'Creando…' : 'Crear cuenta'}</Text>
          </Pressable>

          <Link href="/login" replace style={styles.enlace}>
            ¿Ya tienes cuenta? <Text style={{ fontWeight: '700' }}>Inicia sesión</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
