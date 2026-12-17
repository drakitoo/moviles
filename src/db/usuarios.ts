import type { SQLiteDatabase } from 'expo-sqlite';

import { compararSeguro, generarSal, generarToken, hashContrasena } from '@/seguridad/cifrado';
import { normalizarCorreo, validarRegistro, type DatosRegistro } from '@/seguridad/validacion';

export type Usuario = { id: number; nombre: string; correo: string };

export const ERROR_CREDENCIALES = 'Correo o contraseña incorrectos.';
const DIAS_SESION = 7;
const SAL_FALSA = '00000000000000000000000000000000';

export async function registrarUsuario(db: SQLiteDatabase, datos: DatosRegistro): Promise<Usuario> {
  const error = validarRegistro(datos);
  if (error) throw new Error(error);

  const correo = normalizarCorreo(datos.correo);
  const existe = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM usuarios WHERE correo = ?',
    correo
  );
  if (existe) throw new Error('Ese correo ya está registrado.');

  const nombre = datos.nombre.trim();
  const sal = generarSal();
  const hash = await hashContrasena(datos.contrasena, sal);
  const resultado = await db.runAsync(
    'INSERT INTO usuarios (nombre, correo, hash, sal, creado_en) VALUES (?, ?, ?, ?, ?)',
    nombre,
    correo,
    hash,
    sal,
    new Date().toISOString()
  );
  const id = resultado.lastInsertRowId;

  await db.runAsync('UPDATE reportes SET usuario_id = ? WHERE usuario_id IS NULL', id);

  return { id, nombre, correo };
}

export async function verificarCredenciales(
  db: SQLiteDatabase,
  correo: string,
  contrasena: string
): Promise<Usuario> {
  const fila = await db.getFirstAsync<Usuario & { hash: string; sal: string }>(
    'SELECT id, nombre, correo, hash, sal FROM usuarios WHERE correo = ?',
    normalizarCorreo(correo)
  );
  const hashIngresado = await hashContrasena(contrasena, fila?.sal ?? SAL_FALSA);
  if (!fila || !compararSeguro(hashIngresado, fila.hash)) {
    throw new Error(ERROR_CREDENCIALES);
  }

  return { id: fila.id, nombre: fila.nombre, correo: fila.correo };
}

export async function crearSesion(db: SQLiteDatabase, usuarioId: number): Promise<string> {
  const token = generarToken();
  const expira = new Date(Date.now() + DIAS_SESION * 24 * 60 * 60 * 1000).toISOString();
  await db.runAsync(
    'INSERT INTO sesiones (token, usuario_id, expira_en) VALUES (?, ?, ?)',
    token,
    usuarioId,
    expira
  );
  return token;
}

export async function usuarioDeSesion(
  db: SQLiteDatabase,
  token: string
): Promise<Usuario | null> {
  return db.getFirstAsync<Usuario>(
    `SELECT u.id, u.nombre, u.correo
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token = ? AND s.expira_en > ?`,
    token,
    new Date().toISOString()
  );
}

export async function eliminarSesion(db: SQLiteDatabase, token: string): Promise<void> {
  await db.runAsync('DELETE FROM sesiones WHERE token = ?', token);
}
