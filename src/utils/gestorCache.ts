interface EntradaCache<T> {
  datos: T;
  marcaTiempoMs: number;
  tiempoDeVidaMs: number;
}

const MS_PER_SECOND = 1000;

class GestorCache {
  private static instancia: GestorCache;
  private almacen = new Map<string, EntradaCache<unknown>>();

  private constructor() {}

  public static obtenerInstancia(): GestorCache {
    if (!GestorCache.instancia) {
      GestorCache.instancia = new GestorCache();
    }
    return GestorCache.instancia;
  }

  public guardar<T>(clave: string, datos: T, ttlSegundos: number): void {
    const entrada: EntradaCache<T> = {
      datos,
      marcaTiempoMs: Date.now(),
      tiempoDeVidaMs: ttlSegundos * MS_PER_SECOND,
    };
    this.almacen.set(clave, entrada as EntradaCache<unknown>);
  }

  public recuperar<T>(clave: string): T | null {
    const entrada = this.almacen.get(clave) as EntradaCache<T> | undefined;
    if (!entrada) {
      return null;
    }

    const haExpirado =
      Date.now() - entrada.marcaTiempoMs > entrada.tiempoDeVidaMs;
    if (haExpirado) {
      this.almacen.delete(clave);
      return null;
    }

    return entrada.datos;
  }

  public invalidar(clave: string): void {
    this.almacen.delete(clave);
  }

  public purgarTodo(): void {
    this.almacen.clear();
  }
}

export const gestorCache = GestorCache.obtenerInstancia();
