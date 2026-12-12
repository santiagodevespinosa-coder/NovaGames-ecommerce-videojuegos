import { useActionState, useState } from 'react';
import { juegosService } from '../../services/juegosService';
import type { Juego, RawgDetail } from '../../types';
import { gestorCache } from '../../utils/gestorCache';
import { BuscadorRawgAdmin } from './BuscadorRawgAdmin';

interface FormularioNuevoJuegoProps {
  onAgregarJuego: (nuevoJuego: Juego) => void;
}

interface NuevoJuegoDraft {
  titulo: string;
  descripcion: string;
  precioBase: string;
  descuentoPorcentaje: string;
  fechaLanzamiento: string;
  imagenUrl: string;
  trailerUrl: string;
}

interface NuevoJuegoFormState {
  error: string | null;
  mensajeExito: string | null;
  draft: NuevoJuegoDraft;
}

interface FormFieldsProps {
  initialDraft: NuevoJuegoDraft;
  onAgregarJuego: (nuevoJuego: Juego) => void;
}

const EMPTY_DRAFT: NuevoJuegoDraft = {
  titulo: '',
  descripcion: '',
  precioBase: '',
  descuentoPorcentaje: '0',
  fechaLanzamiento: '',
  imagenUrl: '',
  trailerUrl: '',
};

const inputClass =
  'w-full p-2.5 bg-bg-principal border border-borde rounded-lg text-white box-border';
const labelClass = 'block text-[13px] text-texto-secundario mb-1.5';

function generarSlug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function NuevoJuegoFormFields({ initialDraft, onAgregarJuego }: FormFieldsProps) {
  const [state, formAction, isPending] = useActionState(
    async (
      _prevState: NuevoJuegoFormState,
      formData: FormData
    ): Promise<NuevoJuegoFormState> => {
      const draft: NuevoJuegoDraft = {
        titulo: String(formData.get('titulo') ?? ''),
        descripcion: String(formData.get('descripcion') ?? ''),
        precioBase: String(formData.get('precioBase') ?? ''),
        descuentoPorcentaje: String(formData.get('descuentoPorcentaje') ?? '0'),
        fechaLanzamiento: String(formData.get('fechaLanzamiento') ?? ''),
        imagenUrl: String(formData.get('imagenUrl') ?? ''),
        trailerUrl: String(formData.get('trailerUrl') ?? ''),
      };

      try {
        const nuevoJuego = await juegosService.crearJuego({
          titulo: draft.titulo,
          slug: generarSlug(draft.titulo),
          descripcion: draft.descripcion || null,
          precioBase: parseFloat(draft.precioBase) || 0,
          descuentoPorcentaje: parseInt(draft.descuentoPorcentaje, 10) || 0,
          fechaLanzamiento: draft.fechaLanzamiento || null,
          imagenUrl: draft.imagenUrl || null,
          trailerUrl: draft.trailerUrl || null,
        });

        gestorCache.invalidar('catalogo-juegos');
        onAgregarJuego(nuevoJuego);
        return {
          error: null,
          mensajeExito: '¡Videojuego agregado correctamente al catálogo!',
          draft: EMPTY_DRAFT,
        };
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : 'No se pudo guardar el videojuego.',
          mensajeExito: null,
          draft,
        };
      }
    },
    {
      error: null,
      mensajeExito: null,
      draft: initialDraft,
    }
  );

  return (
    <form
      action={formAction}
      noValidate
      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
    >
      <div>
        <label className={labelClass}>Título del Juego</label>
        <input
          name="titulo"
          type="text"
          defaultValue={state.draft.titulo}
          placeholder="Ej. Grand Theft Auto VI"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Precio Base ($)</label>
        <input
          name="precioBase"
          type="number"
          step="0.01"
          defaultValue={state.draft.precioBase}
          placeholder="59.99"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Descuento (%)</label>
        <input
          name="descuentoPorcentaje"
          type="number"
          defaultValue={state.draft.descuentoPorcentaje}
          placeholder="0"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Fecha de Lanzamiento</label>
        <input
          name="fechaLanzamiento"
          type="date"
          defaultValue={state.draft.fechaLanzamiento}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Ruta de la Imagen (URL / Public)</label>
        <input
          name="imagenUrl"
          type="text"
          defaultValue={state.draft.imagenUrl}
          placeholder="https://... o /images/imagenes-juegos/juego.jpg"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>URL del Tráiler (YouTube Embed)</label>
        <input
          name="trailerUrl"
          type="text"
          defaultValue={state.draft.trailerUrl}
          placeholder="https://www.youtube.com/embed/VIDEO_ID"
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass}>Descripción</label>
        <textarea
          name="descripcion"
          defaultValue={state.draft.descripcion}
          placeholder="Sinopsis del juego..."
          rows={3}
          className={`${inputClass} resize-y`}
        />
      </div>

      {state.error && (
        <div className="sm:col-span-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {state.error}
        </div>
      )}

      {state.mensajeExito && (
        <div className="sm:col-span-2 rounded-lg border border-exito/40 bg-exito/10 px-3 py-2 text-xs text-exito">
          {state.mensajeExito}
        </div>
      )}

      <div className="sm:col-span-2 mt-2.5">
        <button
          type="submit"
          disabled={isPending}
          className="bg-exito text-white border-none py-3 px-6 rounded-[30px] font-extrabold text-sm cursor-pointer shadow-[0_4px_15px_rgba(16,185,129,0.3)] disabled:opacity-60"
        >
          {isPending ? 'Guardando...' : 'Guardar y Publicar en Tienda'}
        </button>
      </div>
    </form>
  );
}

export function FormularioNuevoJuego({ onAgregarJuego }: FormularioNuevoJuegoProps) {
  const [importSeed, setImportSeed] = useState<{
    version: number;
    draft: NuevoJuegoDraft;
  }>({
    version: 0,
    draft: EMPTY_DRAFT,
  });

  const handleImportarJuego = (detalle: RawgDetail) => {
    setImportSeed((prev) => ({
      version: prev.version + 1,
      draft: {
        titulo: detalle.titulo,
        descripcion: detalle.descripcion ?? '',
        precioBase: '',
        descuentoPorcentaje: '0',
        fechaLanzamiento: detalle.fechaLanzamiento ?? '',
        imagenUrl: detalle.imagenUrl ?? '',
        trailerUrl: '',
      },
    }));
  };

  return (
    <div className="bg-bg-tarjeta p-5 sm:p-7 rounded-2xl border border-borde mb-10">
      <h3 className="m-0 mb-5 text-lg text-primario font-bold">
        Añadir Nuevo Videojuego
      </h3>

      <BuscadorRawgAdmin onImportarJuego={handleImportarJuego} />

      <NuevoJuegoFormFields
        key={importSeed.version}
        initialDraft={importSeed.draft}
        onAgregarJuego={onAgregarJuego}
      />
    </div>
  );
}
