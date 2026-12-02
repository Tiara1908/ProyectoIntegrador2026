
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "./lib/supabase";
import "./global.css";

const RecuperarContraseña: React.FC = () => {
  const navigate = useNavigate();
  const { rol } = useParams();

  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [repetirContrasena, setRepetirContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  const esNuevaContrasena = rol === "nueva";

  const nombreRol =
    rol === "alumno"
      ? "Alumno"
      : rol === "profesor"
      ? "Profesor"
      : rol === "administrador"
      ? "Administrador"
      : "Usuario";

  const enviarCorreo = async (
    evento: React.FormEvent<HTMLFormElement>
  ) => {
    evento.preventDefault();
    setMensaje("");
    setExito(false);
    setCargando(true);

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/recuperar/nueva`,
        });

      if (error) throw error;

      setExito(true);
      setMensaje(
        "Si existe una cuenta con ese correo, recibirás un enlace para recuperar tu contraseña. Revisá también Spam."
      );
    } catch (error: unknown) {
      setMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo enviar el correo. Intentá nuevamente."
      );
    } finally {
      setCargando(false);
    }
  };

  const guardarContrasena = async (
    evento: React.FormEvent<HTMLFormElement>
  ) => {
    evento.preventDefault();
    setMensaje("");
    setExito(false);

    if (contrasena.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (contrasena !== repetirContrasena) {
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    try {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        throw new Error(
          "El enlace venció o ya no es válido. Solicitá otro correo de recuperación."
        );
      }

      const { error } = await supabase.auth.updateUser({
        password: contrasena,
      });

      if (error) throw error;

      await supabase.auth.signOut();

      setExito(true);
      setMensaje(
        "¡Contraseña actualizada correctamente! Ya podés iniciar sesión."
      );
    } catch (error: unknown) {
      setMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo cambiar la contraseña."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="pagina">
      {/* HEADER */}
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

      {/* BARRA DE NAVEGACIÓN */}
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

      {/* RECUPERACIÓN */}
      <div className="recuperar-contenedor">
        <div className="recuperar-card">
          <img
            src="/logop.jpg"
            alt="Logo PROA"
            className="recuperar-logo"
          />

          {esNuevaContrasena ? (
            <>
              <h1>Crear nueva contraseña</h1>

              <p className="recuperar-subtitulo">
                Elegí una contraseña nueva para tu cuenta.
              </p>

              <div className="recuperar-icono">🔒</div>

              <form onSubmit={guardarContrasena}>
                <p className="recuperar-instruccion">
                  Ingresá tu nueva contraseña y repetila para
                  confirmar.
                </p>

                <div className="recuperar-campo">
                  <span>🔒</span>
                  <input
                    type="password"
                    placeholder="Nueva contraseña"
                    autoComplete="new-password"
                    minLength={6}
                    value={contrasena}
                    onChange={(e) =>
                      setContrasena(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="recuperar-campo">
                  <span>🔒</span>
                  <input
                    type="password"
                    placeholder="Repetir contraseña"
                    autoComplete="new-password"
                    minLength={6}
                    value={repetirContrasena}
                    onChange={(e) =>
                      setRepetirContrasena(e.target.value)
                    }
                    required
                  />
                </div>

                {mensaje && (
                  <p role={exito ? "status" : "alert"}>
                    {mensaje}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-recuperar"
                  disabled={cargando || exito}
                >
                  {cargando
                    ? "GUARDANDO..."
                    : "CAMBIAR CONTRASEÑA"}
                </button>

                {exito && (
                  <button
                    type="button"
                    className="btn-volver-login"
                    onClick={() => navigate("/login")}
                  >
                    ← Ir al inicio de sesión
                  </button>
                )}
              </form>
            </>
          ) : (
            <>
              <h1>¿Olvidaste tu contraseña?</h1>

              <p className="recuperar-subtitulo">
                No te preocupes, podemos ayudarte a recuperarla.
              </p>

              <div className="recuperar-icono">🔒</div>

              <p className="recuperar-instruccion">
                Ingresá el correo electrónico de tu cuenta de{" "}
                {nombreRol} para recibir el enlace de recuperación.
              </p>

              <form onSubmit={enviarCorreo}>
                <div className="recuperar-campo">
                  <span>✉</span>
                  <input
                    type="email"
                    placeholder="Correo electrónico"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {mensaje && (
                  <p role={exito ? "status" : "alert"}>
                    {mensaje}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-recuperar"
                  disabled={cargando}
                >
                  {cargando
                    ? "ENVIANDO..."
                    : "RECUPERAR CONTRASEÑA"}
                </button>
              </form>

              <button
                type="button"
                className="btn-volver-login"
                onClick={() => navigate(`/login/${rol}`)}
              >
                ← Volver al inicio de sesión
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecuperarContraseña;
