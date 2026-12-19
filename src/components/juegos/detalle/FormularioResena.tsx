import { useActionState, useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { resenasService } from '../../../services/resenasService';
import type { Resena } from '../../../types';

interface FormularioResenaProps {
  idJuego: number;
  yaTieneResena: boolean;
  onResenaCreada: (nueva: Resena) => void;
}

interface ReviewFormState {
  error: string | null;
  draft: string;
}

const INITIAL_STATE: ReviewFormState = {
  error: null,
  draft: '',
};

export function FormularioResena({
  idJuego,
  yaTieneResena,
  onResenaCreada,
}: FormularioResenaProps) {
  const { usuarioLogueado, abrirModalAuth } = useAuth();
  const [recomendado, setRecomendado] = useState(true);

  const [state, formAction, isPending] = useActionState(
    async (_prevState: ReviewFormState, formData: FormData): Promise<ReviewFormState> => {
      if (!usuarioLogueado) {
        abrirModalAuth('login');
        return { error: null, draft: String(formData.get('comentario') ?? '') };
      }

      const rawComentario = String(formData.get('comentario') ?? '');
      const comentarioLimpio = rawComentario.trim();

      if (yaTieneResena) {
        return {
          error: 'Ya publicaste una reseña para este juego. Solo puedes tener una reseña por juego.',
          draft: rawComentario,
        };
      }

      if (!comentarioLimpio) {
        return {
          error: 'La reseña no puede estar vacía. Escribe tu opinión antes de publicar.',
          draft: '',
        };
      }

      try {
        const nueva = await resenasService.crearResena({
          idUsuario: usuarioLogueado.idUsuario,
          idJuego,
          recomendado,
          comentario: comentarioLimpio,
        });
        onResenaCreada({
          ...nueva,
          nombreUsuario: nueva.nombreUsuario ?? usuarioLogueado.nombreUsuario,
        });
        return INITIAL_STATE;
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : 'No se pudo publicar la reseña.',
          draft: rawComentario,
        };
      }
    },
    INITIAL_STATE
  );

  if (!usuarioLogueado) {
    return (
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 bg-[#070B14]/70 border border-borde rounded-lg p-4">
        <span className="text-sm text-texto-secundario">
          Inicia sesión para compartir tu reseña con la comunidad.
        </span>
        <button
          type="button"
          onClick={() => abrirModalAuth('login')}
          className="nova-btn-outline nova-blade-chamfer text-primario px-4 py-2 text-xs font-bold cursor-pointer"
        >
          Iniciar Sesión
        </button>
      </div>
    );
  }

  if (yaTieneResena) {
    return (
      <div className="mb-8 bg-[#070B14]/70 border border-primario/30 rounded-lg p-4">
        <p className="m-0 text-sm text-texto-secundario">
          Ya publicaste una reseña para este juego. Solo se permite una reseña por usuario en cada juego.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      noValidate
      className="mb-8 bg-[#070B14]/70 border border-borde rounded-lg p-5"
    >
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-texto-secundario">
          ¿Recomiendas este juego?
        </span>
        <button
          type="button"
          onClick={() => setRecomendado(true)}
          className={`nova-blade-chamfer px-4 py-1.5 text-xs font-bold cursor-pointer transition-all ${
            recomendado
              ? 'bg-exito text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
              : 'nova-btn-outline text-texto-secundario'
          }`}
        >
          👍 Sí, lo recomiendo
        </button>
        <button
          type="button"
          onClick={() => setRecomendado(false)}
          className={`nova-blade-chamfer px-4 py-1.5 text-xs font-bold cursor-pointer transition-all ${
            !recomendado
              ? 'bg-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
              : 'nova-btn-outline text-texto-secundario'
          }`}
        >
          👎 No lo recomiendo
        </button>
      </div>

      <textarea
        name="comentario"
        defaultValue={state.draft}
        required
        placeholder="Escribe tu opinión sobre el juego..."
        rows={3}
        className="w-full p-3 bg-bg-superficie/90 border border-borde rounded-lg text-texto-principal text-sm outline-none box-border resize-y focus:border-primario mb-3"
      />

      {state.error && (
        <p className="mt-0 mb-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="nova-btn-primary nova-blade-chamfer text-white py-2.5 px-6 font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-60"
      >
        {isPending ? 'Publicando...' : 'Publicar Reseña'}
      </button>
    </form>
  );
}
