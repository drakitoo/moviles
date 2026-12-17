import type { SQLiteDatabase } from 'expo-sqlite';

export type Categoria = 'basura' | 'areas_verdes' | 'agua' | 'otro';

export const CATEGORIAS: { valor: Categoria; etiqueta: string; icono: string }[] = [
  { valor: 'basura', etiqueta: 'Basura', icono: '🗑️' },
  { valor: 'areas_verdes', etiqueta: 'Áreas verdes', icono: '🌳' },
  { valor: 'agua', etiqueta: 'Agua', icono: '💧' },
  { valor: 'otro', etiqueta: 'Otro', icono: '📌' },
];

type FilaReporte = {
  id: number;
  titulo: string;
  categoria: Categoria;
  barrio: string;
  foto_uri: string | null;
  latitud: number | null;
  longitud: number | null;
  resuelto: number;
  creado_en: string;
};

export type Reporte = Omit<FilaReporte, 'resuelto'> & { resuelto: boolean };
export type NuevoReporte = {
  titulo: string;
  categoria: Categoria;
  barrio: string;
  fotoUri?: string | null;
  latitud?: number | null;
  longitud?: number | null;
};

const aReporte = (fila: FilaReporte): Reporte => ({
  ...fila,
  resuelto: fila.resuelto === 1,
});

export function validarReporte(datos: NuevoReporte): string | null {
  if (datos.titulo.trim().length < 5) return 'El título debe tener al menos 5 caracteres.';
  if (!CATEGORIAS.some((categoria) => categoria.valor === datos.categoria)) {
    return 'Elige una categoría.';
  }
  if (datos.barrio.trim().length === 0) return 'Indica el barrio (o guárdalo en tu perfil).';
  return null;
}

export async function listarReportes(db: SQLiteDatabase, usuarioId: number): Promise<Reporte[]> {
  const filas = await db.getAllAsync<FilaReporte>(
    'SELECT * FROM reportes WHERE usuario_id = ? ORDER BY resuelto ASC, id DESC',
    usuarioId
  );
  return filas.map(aReporte);
}

export async function crearReporte(
  db: SQLiteDatabase,
  usuarioId: number,
  datos: NuevoReporte
): Promise<number> {
  const error = validarReporte(datos);
  if (error) throw new Error(error);

  const resultado = await db.runAsync(
    `INSERT INTO reportes
      (titulo, categoria, barrio, creado_en, usuario_id, foto_uri, latitud, longitud)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    datos.titulo.trim(),
    datos.categoria,
    datos.barrio.trim(),
    new Date().toISOString(),
    usuarioId,
    datos.fotoUri ?? null,
    datos.latitud ?? null,
    datos.longitud ?? null
  );
  return resultado.lastInsertRowId;
}

export async function cambiarEstado(
  db: SQLiteDatabase,
  usuarioId: number,
  id: number,
  resuelto: boolean
): Promise<void> {
  await db.runAsync(
    'UPDATE reportes SET resuelto = ? WHERE id = ? AND usuario_id = ?',
    resuelto ? 1 : 0,
    id,
    usuarioId
  );
}

export async function eliminarReporte(
  db: SQLiteDatabase,
  usuarioId: number,
  id: number
): Promise<void> {
  await db.runAsync('DELETE FROM reportes WHERE id = ? AND usuario_id = ?', id, usuarioId);
}

export async function contarPendientes(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  const fila = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM reportes WHERE resuelto = 0 AND usuario_id = ?',
    usuarioId
  );
  return fila?.total ?? 0;
}
