import { useEffect } from 'react';
import { Stack } from 'expo-router/stack';
import { SQLiteProvider } from 'expo-sqlite';
import { ActivityIndicator, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { SesionProvider, useSesion } from '@/context/SesionContext';
import { migrarBaseDeDatos } from '@/db/database';
import { configurarNotificaciones } from '@/nativo/notificaciones';

function NavegacionRaiz() {
  const { usuario, cargando } = useSesion();

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colores.primario }}>
        <ActivityIndicator size="large" color={Colores.acento} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={usuario !== null}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="explore" />
      </Stack.Protected>
      <Stack.Protected guard={usuario === null}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void configurarNotificaciones().catch((error: unknown) => {
      console.error('No se pudieron configurar las notificaciones locales.', error);
    });
  }, []);

  return (
    <SQLiteProvider databaseName="ecoreporte.db" onInit={migrarBaseDeDatos}>
      <SesionProvider>
        <NavegacionRaiz />
      </SesionProvider>
    </SQLiteProvider>
  );
}