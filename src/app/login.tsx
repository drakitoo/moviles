import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { Campo } from '@/components/Campo';
import { estilosAuth as styles } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';
import { validarLogin } from '@/seguridad/validacion';

export default function LoginScreen() {
  const { iniciarSesion, bloqueadoHasta } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [ahora, setAhora] = useState(0);

  useEffect(() => {
    if (!bloqueadoHasta) return;
    const actualizarAhora = setTimeout(() => setAhora(Date.now()), 0);
    const id = setInterval(() => {
      const actual = Date.now();
      setAhora(actual);
      if (actual >= bloqueadoHasta) clearInterval(id);
    }, 1000);
    return () => {
      clearTimeout(actualizarAhora);
      clearInterval(id);
    };
  }, [bloqueadoHasta]);

  const segundosBloqueo = bloqueadoHasta
    ? Math.max(0, Math.ceil((bloqueadoHasta - ahora) / 1000))
    : 0;
  const bloqueado = segundosBloqueo > 0;

  async function ingresar() {
    const problema = validarLogin(correo, contrasena);
    if (problema) {
      setError(problema);
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      await iniciarSesion(correo, contrasena);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión. Intenta de nuevo.');
      setContrasena('');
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
          <Text style={styles.titulo}>EcoReporte Cuenca</Text>
          <Text style={styles.subtitulo}>Inicia sesión para ver tus reportes</Text>
        </View>

        <View style={styles.tarjeta}>
          <Campo
            etiqueta="Correo"
            value={correo}
            onChangeText={(valor) => {
              setCorreo(valor);
              setError(null);
            }}
            placeholder="nombre@correo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Campo
            etiqueta="Contraseña"
            esContrasena
            value={contrasena}
            onChangeText={(valor) => {
              setContrasena(valor);
              setError(null);
            }}
            placeholder="Tu contraseña"
            autoComplete="password"
          />

          {bloqueado ? (
            <Text accessibilityRole="alert" style={styles.error}>
              Demasiados intentos. Espera {segundosBloqueo} s.
            </Text>
          ) : (
            error && (
              <Text accessibilityRole="alert" style={styles.error}>
                {error}
              </Text>
            )
          )}

          <Pressable
            accessibilityRole="button"
            style={[styles.boton, (bloqueado || enviando) && styles.botonInactivo]}
            onPress={ingresar}
            disabled={bloqueado || enviando}
          >
            <Text style={styles.textoBoton}>{enviando ? 'Verificando…' : 'Ingresar'}</Text>
          </Pressable>

          <Link href="/registro" replace style={styles.enlace}>
            ¿No tienes cuenta? <Text style={{ fontWeight: '700' }}>Regístrate</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
