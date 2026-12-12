import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { Usuario } from '../../types';

interface RutaProtegidaProps {
  rolesPermitidos?: Usuario['tipoUsuario'][];
}

export function RutaProtegida({ rolesPermitidos }: RutaProtegidaProps) {
  const { usuarioLogueado, abrirModalAuth } = useAuth();

  if (!usuarioLogueado) {
    return (
      <div className="max-w-[600px] mx-auto rounded-2xl border border-borde bg-bg-tarjeta p-8 text-center">
        <h2 className="mt-0 text-xl font-bold text-texto-principal">
          Sesión requerida
        </h2>
        <p className="mb-6 text-sm text-texto-secundario">
          Inicia sesión para acceder a esta sección.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => abrirModalAuth('login')}
            className="nova-btn-primary nova-blade-chamfer text-white py-2.5 px-5 font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Iniciar Sesión
          </button>
          <Link
            to="/"
            className="nova-btn-outline nova-blade-chamfer text-primario py-2.5 px-5 font-bold text-xs uppercase tracking-wider no-underline"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  if (
    rolesPermitidos &&
    rolesPermitidos.length > 0 &&
    !rolesPermitidos.includes(usuarioLogueado.tipoUsuario)
  ) {
    return (
      <div className="max-w-[600px] mx-auto rounded-2xl border border-borde bg-bg-tarjeta p-8 text-center">
        <h2 className="mt-0 text-xl font-bold text-texto-principal">
          Acceso restringido
        </h2>
        <p className="mb-0 text-sm text-texto-secundario">
          Inicia sesión con una cuenta de Administrador o Desarrollador para
          gestionar el catálogo.
        </p>
      </div>
    );
  }

  return <Outlet />;
}
