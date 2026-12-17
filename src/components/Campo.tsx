import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Colores } from '@/constants/colores';

type Props = TextInputProps & { etiqueta: string; esContrasena?: boolean };

export function Campo({ etiqueta, esContrasena = false, style, ...props }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.grupo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.fila}>
        <TextInput
          {...props}
          style={[styles.input, style]}
          placeholderTextColor={Colores.textoSuave}
          secureTextEntry={esContrasena && !visible}
          autoCapitalize={esContrasena ? 'none' : props.autoCapitalize}
          autoCorrect={!esContrasena}
        />
        {esContrasena && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityState={{ expanded: visible }}
            onPress={() => setVisible((actual) => !actual)}
            style={styles.ojo}
          >
            <Text style={styles.textoOjo}>{visible ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 6 },
  etiqueta: { color: Colores.texto, fontWeight: '600' },
  fila: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: Colores.texto,
  },
  ojo: { position: 'absolute', right: 10, paddingVertical: 6, paddingHorizontal: 6 },
  textoOjo: { color: Colores.primario, fontWeight: '600', fontSize: 13 },
});