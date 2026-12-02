import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../global.css";

const Administrador: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const iniciarSesion = async (
    evento: React.FormEvent<HTMLFormElement>
  ) => {
    evento.preventDefault();
    setMensaje("");
    setCargando(true);

    try {
      const { data, error } =
  await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: contrasena,
  });

console.log("ERROR DEL LOGIN:", error);
console.log("USUARIO DEL LOGIN:", data.user);
console.log("SESIÓN DEL LOGIN:", data.session);

      if (error) {
        throw new Error(
          "Correo o contraseña incorrectos. Revisá tus datos."
        );
      }

      if (!data.user) {
        throw new Error("No se pudo iniciar sesión.");
      }

      const { data: perfil, error: errorPerfil } =
        await supabase
          .from("perfiles")
          .select("rol")
          .eq("id", data.user.id)
          .single();

      if (errorPerfil || !perfil) {
        await supabase.auth.signOut();
        throw new Error(
          "No encontramos tu perfil. Contactá al administrador."
        );
      }

      if (
        typeof perfil.rol !== "string" ||
        perfil.rol.trim().toLowerCase() !== "administrador"
      ) {
        await supabase.auth.signOut();
        throw new Error(
          "Esta cuenta no tiene permisos para ingresar como administrador."
        );
      }

      console.log("SESIÓN DESPUÉS DEL LOGIN:", data.session);
      const { data: sesionActual } = await supabase.auth.getSession();

console.log("SESIÓN GUARDADA:", sesionActual.session);
console.log("ID DEL USUARIO:", sesionActual.session?.user.id);
navigate("/admin/inicio_admin");  
    } catch (error: unknown) {
      setMensaje(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al iniciar sesión."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="pagina">
      <header className="header">
        <div className="logo-section">
          <img
            src="/logop.jpg"
            alt="Logo PROA"
            className="logo"
          />

          <div className="logo-text">
            <h1>PROA</h1>
            <span>Despeñaderos</span>
          </div>
        </div>

        <div className="titulo-sistema">
          SISTEMA DE GESTIÓN ESCOLAR
        </div>

        <button
          type="button"
          className="volver-btn"
          onClick={() => navigate("/inicio")}
        >
          <span>↩</span>
          VOLVER AL INICIO
        </button>
      </header>

      <nav className="navbar">
        <button
          type="button"
          onClick={() => navigate("/inicio")}
        >
          INICIO
        </button>

        <button
          type="button"
          onClick={() => navigate("/contacto")}
        >
          CONTACTO
        </button>
      </nav>

      <div className="login-alumno">
        <div className="login-contenedor">
          <form
            className="login-formulario"
            onSubmit={iniciarSesion}
          >
            <img
              src="/logop.jpg"
              alt="Logo PROA"
              className="login-logo"
            />

            <h1>Iniciar Sesión</h1>

            <p className="login-subtitulo">
              Acceso para Administradores
            </p>

            <p className="login-instruccion">
              Usá tu correo electrónico y contraseña
            </p>

            <div className="campo">
              <input
                type="email"
                placeholder="Correo electrónico"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <input
                type="password"
                placeholder="Contraseña"
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
              />
            </div>

            <button
              type="button"
              className="olvidaste"
              onClick={() =>
                navigate("/recuperar/administrador")
              }
            >
              ¿Olvidaste tu contraseña?
            </button>

            {mensaje && (
              <p role="alert" aria-live="polite">
                {mensaje}
              </p>
            )}

            <button
              type="submit"
              className="btn-ingresar"
              disabled={cargando}
            >
              {cargando
                ? "INGRESANDO..."
                : "INICIAR SESIÓN"}
            </button>

            <button
              type="button"
              className="btn-volver"
              onClick={() => navigate("/login")}
            >
              ← Volver
            </button>
          </form>

          <div className="login-bienvenida">
            <div className="circulo">
              <h2>¡Bienvenido!</h2>

              <p>
                Ingresá tus datos personales
                <br />
                para acceder al sistema.
              </p>

              <div className="rol">ADMINISTRADOR</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Administrador;