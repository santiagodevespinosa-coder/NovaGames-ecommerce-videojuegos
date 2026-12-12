import { jwtDecode, type JwtPayload } from 'jwt-decode';

function decodificarToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}

const MS_PER_SECOND = 1000;

export function isTokenExpired(token: string): boolean {
  const payload = decodificarToken(token);
  if (!payload || typeof payload.exp !== 'number') {
    return false;
  }
  const currentUnixSeconds = Math.floor(Date.now() / MS_PER_SECOND);
  return payload.exp <= currentUnixSeconds;
}

/*
El tiempo Unix (Unix Timestamp) es simplemente un cronómetro gigante que cuentan las computadoras 
en segundos desde el 1 de enero de 1970

const currentUnixSeconds = Math.floor(Date.now() / MS_PER_SECOND);
Esta funcion toma la fecha actual y la divide en 1000 para obtener los segundos
Se divide en 1000MS porque cada 1000MS es un segundo.

Al hacer eso de arriba obtenemos la fecha actual en segundos

Entonces con return payload.exp <= currentUnixSeconds;
Estamos comparando si la fecha actual es menor o igual a la fecha de expiracion
y asi sabemos si expiró el token o no.
*/