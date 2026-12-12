export function formatearPrecio(precio: number): string {
  return precio === 0 ? 'Gratis' : `$${precio.toFixed(2)}`;
}
