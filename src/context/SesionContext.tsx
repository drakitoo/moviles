import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  crearSesion,
  eliminarSesion,
  ERROR_CREDENCIALES,
  registrarUsuario,
  usuarioDeSesion,
  verificarCredenciales,
  type Usuario,
} from '@/db/usuarios';
import type { DatosRegistro } from '@/seguridad/validacion';
import { guardarPerfil, validarPerfil } from '@/storage/perfil';
import { borrarToken, guardarToken, leerToken } from '@/storage/sesion';

const MAX_INTENTOS = 3;
const SEGUNDOS_BLOQUEO = 30;

type ValorSesion = {
  usuario: Usuario | null;
  cargando: boolean;
  bloqueadoHasta: number | null;
  registrar: (datos: DatosRegistro, barrio: string) => Promise<void>;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const SesionContext = createContext<ValorSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [bloqueadoHasta, setBloqueadoHasta] = useState<number | null>(null);
  const intentosFallidos = useRef(0);

  useEffect(() => {
    let activa = true;

    async function restaurar() {
      try {
        const token = await leerToken();
        if (token) {
          const usuarioGuardado = await usuarioDeSesion(db, token);
          if (!activa) return;
          if (usuarioGuardado) {
            setUsuario(usuarioGuardado);
          } else {
            await borrarToken();
          }
        }
      } catch {
        if (activa) setUsuario(null);
      } finally {
        if (activa) setCargando(false);
      }
    }

    void restaurar();
    return () => {
      activa = false;
    };
  }, [db]);

  const abrirSesion = useCallback(
    async (nuevoUsuario: Usuario) => {
      const token = await crearSesion(db, nuevoUsuario.id);
      await guardarToken(token);
      setUsuario(nuevoUsuario);
    },
    [db]
  );

  const registrar = useCallback(
    async (datos: DatosRegistro, barrio: string) => {
      const barrioNormalizado = barrio.trim();
      if (barrioNormalizado) {
        const errorPerfil = validarPerfil({ barrio: barrioNormalizado });
        if (errorPerfil) throw new Error(errorPerfil);
      }

      const nuevoUsuario = await registrarUsuario(db, datos);
      if (barrioNormalizado) {
        await guardarPerfil(nuevoUsuario.id, { barrio: barrioNormalizado });
      }
      await abrirSesion(nuevoUsuario);
      intentosFallidos.current = 0;
      setBloqueadoHasta(null);
    },
    [db, abrirSesion]
  );

  const iniciarSesion = useCallback(
    async (correo: string, contrasena: string) => {
      const ahora = Date.now();
      if (bloqueadoHasta !== null && ahora < bloqueadoHasta) {
        const faltan = Math.ceil((bloqueadoHasta - ahora) / 1000);
        throw new Error(`Demasiados intentos. Espera ${faltan} s.`);
      }
      if (bloqueadoHasta !== null) setBloqueadoHasta(null);

      let usuarioVerificado: Usuario;
      try {
        usuarioVerificado = await verificarCredenciales(db, correo, contrasena);
      } catch (error) {
        if (!(error instanceof Error) || error.message !== ERROR_CREDENCIALES) {
          throw error;
        }

        intentosFallidos.current += 1;
        if (intentosFallidos.current >= MAX_INTENTOS) {
          intentosFallidos.current = 0;
          setBloqueadoHasta(Date.now() + SEGUNDOS_BLOQUEO * 1000);
          throw new Error(`Demasiados intentos. Espera ${SEGUNDOS_BLOQUEO} s.`);
        }
        throw error;
      }

      intentosFallidos.current = 0;
      setBloqueadoHasta(null);
      await abrirSesion(usuarioVerificado);
    },
    [db, abrirSesion, bloqueadoHasta]
  );

  const cerrarSesion = useCallback(async () => {
    const token = await leerToken();
    if (token) await eliminarSesion(db, token);
    await borrarToken();
    setUsuario(null);
    intentosFallidos.current = 0;
    setBloqueadoHasta(null);
  }, [db]);

  return (
    <SesionContext.Provider
      value={{ usuario, cargando, bloqueadoHasta, registrar, iniciarSesion, cerrarSesion }}
    >
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion(): ValorSesion {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error('useSesion debe usarse dentro de <SesionProvider>');
  return valor;
}
