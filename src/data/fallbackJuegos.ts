import type { Juego } from '../types';

export const FALLBACK_JUEGOS: Juego[] = [
  {
    id: 1,
    titulo: 'Cyberpunk 2077',
    descripcion: 'Un RPG de acción y aventura en mundo abierto ambientado en Night City.',
    precio: 59.99,
    desarrolladorId: 1,
    imagenUrl: '/images/imagenes-juegos/imagen_cyberpunk_2077.webp',
  },
  {
    id: 2,
    titulo: 'Minecraft',
    descripcion: 'Explora mundos infinitos y construye de todo, desde la casa más simple hasta el castillo más grandioso.',
    precio: 29.99,
    desarrolladorId: 2,
    imagenUrl: '/images/imagenes-juegos/imagen_minecraft.webp',
  },
  {
    id: 3,
    titulo: 'The Witcher 3: Wild Hunt',
    descripcion: 'Juego de rol de fantasía de mundo abierto basado en una historia y centrado en las opciones.',
    precio: 39.99,
    desarrolladorId: 3,
    imagenUrl: '/images/imagenes-juegos/imagen_the_witcher_3_wild_hunt.webp',
  },
];
