import { useActionState, useState } from 'react';
import { authService } from '../../services/authService';
import type { Usuario } from '../../types';

interface PanelLoginProps {
  initialMode?: 'login' | 'register';
  onLoginExitoso: (usuario: Usuario) => void;
  onCerrar: () => void;
}

interface PanelLoginFormProps {
  modo: 'login' | 'register';
  onLoginExitoso: (usuario: Usuario) => void;
}

interface LoginFormState {
  error: string | null;
  nombreUsuario: string;
  email: string;
}

const INITIAL_STATE: LoginFormState = {
  error: null,
  nombreUsuario: '',
  email: '',
};

const inputClass =
  'w-full py-3 px-3.5 bg-bg-superficie/90 border border-borde rounded-lg text-texto-principal text-sm box-border outline-none transition-all focus:border-primario focus:shadow-[0_0_12px_rgba(56,189,248,0.2)]';
const labelClass = 'block text-[13px] text-texto-secundario mb-1.5';

function PanelLoginForm({ modo, onLoginExitoso }: PanelLoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    async (
      _prevState: LoginFormState,
      formData: FormData
    ): Promise<LoginFormState> => {
      const nombreUsuario = String(formData.get('nombreUsuario') ?? '').trim();
      const email = String(formData.get('email') ?? '').trim();
      const password = String(formData.get('password') ?? '');

      if (modo === 'register' && password.length < 8) {
        return {
          error: 'La contraseña debe tener al menos 8 caracteres.',
          nombreUsuario,
          email,
        };
      }

      try {
        const datos =
          modo === 'login'
            ? await authService.login({ email, password })
            : await authService.signup({
                nombreUsuario,
                email,
                password,
                tipoUsuario: 'Cliente',
              });

        onLoginExitoso(datos.usuario);
        return INITIAL_STATE;
      } catch (err: unknown) {
        return {
          error:
            err instanceof Error
              ? err.message
              : 'Ocurrió un error al autenticar.',
          nombreUsuario,
          email,
        };
      }
    },
    INITIAL_STATE
  );

  return (
    <>
      {state.error && (
        <div className="mb-4 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
          {state.error}
        </div>
      )}

      <form action={formAction} noValidate className="flex flex-col gap-4">
        {modo === 'register' && (
          <div>
            <label className={labelClass}>Nombre de Usuario</label>
            <input
              name="nombreUsuario"
              type="text"
              defaultValue={state.nombreUsuario}
              placeholder="Ej. gamer_pro99"
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className={labelClass}>Correo Electrónico</label>
          <input
            name="email"
            type="email"
            defaultValue={state.email}
            placeholder="tu@email.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Contraseña {modo === 'register' && <span className="text-xs text-texto-secundario/80">(mínimo 8 caracteres)</span>}
          </label>
          <input
            name="password"
            type="password"
            minLength={modo === 'register' ? 8 : undefined}
            placeholder={modo === 'register' ? 'Mínimo 8 caracteres' : '••••••••'}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 nova-btn-primary text-white p-3 rounded-[30px] font-bold text-[15px] cursor-pointer disabled:opacity-50"
        >
          {isPending
            ? 'Procesando...'
            : modo === 'login'
              ? 'Entrar a Nova Games'
              : 'Registrarme en Nova Games'}
        </button>
      </form>
    </>
  );
}

export function PanelLogin({
  initialMode = 'login',
  onLoginExitoso,
  onCerrar,
}: PanelLoginProps) {
  const [modo, setModo] = useState<'login' | 'register'>(initialMode);

  const alternarModo = () => {
    setModo((prev) => (prev === 'login' ? 'register' : 'login'));
  };

  return (
    <div className="fixed inset-0 w-screen h-screen bg-black/75 flex items-center justify-center z-[1000] backdrop-blur-sm p-4">
      <div className="bg-bg-tarjeta/95 border border-primario/35 rounded-2xl p-6 sm:p-8 w-full max-w-[420px] shadow-[0_25px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(56,189,248,0.12)] text-texto-principal">
        <div className="flex justify-between items-center mb-6">
          <h2 className="m-0 text-xl font-bold">
            {modo === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </h2>
          <button
            type="button"
            onClick={onCerrar}
            className="bg-transparent border-none text-texto-secundario text-lg cursor-pointer hover:text-texto-principal"
          >
            ✕
          </button>
        </div>

        <PanelLoginForm
          key={modo}
          modo={modo}
          onLoginExitoso={onLoginExitoso}
        />

        <div className="mt-5 text-center text-xs text-texto-secundario">
          {modo === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button
            type="button"
            onClick={alternarModo}
            className="bg-transparent border-none p-0 text-primario font-semibold cursor-pointer hover:underline"
          >
            {modo === 'login' ? 'Regístrate aquí' : 'Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
