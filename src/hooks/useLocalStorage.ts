import { useEffect, useState } from 'react';

export function useLocalStorage<T>(
  clave: string,
  valorInicial: T
): [T, (valor: T | ((prev: T) => T)) => void] {
  const [estadoAlmacenado, setEstadoAlmacenado] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(clave);
      return item ? (JSON.parse(item) as T) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(clave, JSON.stringify(estadoAlmacenado));
    } catch {
      return;
    }
  }, [clave, estadoAlmacenado]);

  return [estadoAlmacenado, setEstadoAlmacenado];
}
