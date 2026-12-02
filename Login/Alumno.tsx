
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../global.css";

const Alumno: React.FC = () => {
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

     if (error) {
  console.error("ERROR DE SUPABASE AUTH:", error);

  throw new Error(error.message);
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

      if (perfil.rol !== "alumno") {
        await supabase.auth.signOut();
        throw new Error(
          "Esta cuenta no corresponde a un alumno."
        );
      }

      navigate("/alumno");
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
          <span>↩</span> VOLVER AL INICIO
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
              Acceso para alumnos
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
                onChange={(e) =>
                  setContrasena(e.target.value)
                }
                required
              />
            </div>

            <button
              type="button"
              className="olvidaste"
              onClick={() => navigate("/recuperar/alumno")}
            >
              ¿Olvidaste tu contraseña?
            </button>

            {mensaje && (
              <p role="alert" aria-live="polite">
                {mensaje}
              </p>
            )}

            <p className="registro-texto">
              ¿No estás registrado?{" "}
              <button
                type="button"
                className="registro-btn"
                onClick={() => navigate("/registro/alumno")}
              >
                Registrate aquí
              </button>
            </p>

            <button
              type="submit"
              className="btn-ingresar"
              disabled={cargando}
            >
              {cargando ? "INGRESANDO..." : "INICIAR SESIÓN"}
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

              <div className="rol">ALUMNO</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Alumno;
