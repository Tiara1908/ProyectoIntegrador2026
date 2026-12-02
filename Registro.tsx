
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "./lib/supabase";
import "./global.css";

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const { rol } = useParams();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [repetirContrasena, setRepetirContrasena] = useState("");

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState(false);
  const [cargando, setCargando] = useState(false);

  // El registro público solamente permite alumnos.
  const esRegistroAlumno = rol === "alumno";

  
const registrar = async (
  evento: React.FormEvent<HTMLFormElement>
) => {
  evento.preventDefault();
  setMensaje("");
  setError(false);

  if (!esRegistroAlumno) {
    setError(true);
    setMensaje("El registro público está disponible solamente para alumnos.");
    return;
  }

  if (
    !nombre.trim() ||
    !apellido.trim() ||
    !email.trim() ||
    !usuario.trim() ||
    !contrasena ||
    !repetirContrasena
  ) {
    setError(true);
    setMensaje("Completá todos los campos.");
    return;
  }

  if (contrasena.length < 6) {
    setError(true);
    setMensaje("La contraseña debe tener al menos 6 caracteres.");
    return;
  }

  if (contrasena !== repetirContrasena) {
    setError(true);
    setMensaje("Las contraseñas no coinciden.");
    return;
  }

  setCargando(true);

  try {
    // 1. CREAR CUENTA EN AUTHENTICATION
    const { data, error: errorRegistro } =
      await supabase.auth.signUp({
        email: email.trim(),
        password: contrasena,
        options: {
          data: {
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            usuario: usuario.trim(),
            rol: "alumno",
          },
        },
      });

    if (errorRegistro) {
      throw errorRegistro;
    }

    if (!data.user) {
      throw new Error("No se pudo crear la cuenta.");
    }

    // 2. COMPROBAR QUE HAYA UNA SESIÓN
    if (!data.session) {
      setMensaje(
        "La cuenta se creó, pero todavía necesita confirmación de correo. Revisá la configuración de Supabase."
      );
      setError(false);
      return;
    }

    // 3. GUARDAR LOS DATOS EN LA TABLA PERFILES
   if (!data.session) {
  setMensaje(
    "La cuenta se creó, pero todavía necesita confirmación de correo."
  );
  setError(false);
  return;
}

// El trigger de Supabase crea automáticamente el perfil.
setMensaje("¡Cuenta creada correctamente!");
setError(false);

navigate("/alumno");


    // 4. REGISTRO COMPLETADO
    setMensaje("¡Cuenta creada correctamente!");
    setError(false);

    navigate("/alumno");

  } catch (e: unknown) {
    setError(true);

    if (e instanceof Error) {
      setMensaje(
        e.message === "User already registered"
          ? "Ese correo ya está registrado. Probá iniciar sesión."
          : e.message
      );
    } else {
      setMensaje("Ocurrió un error al crear la cuenta.");
    }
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

      {/* NAVBAR */}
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

      {/* REGISTRO */}
      <div className="registro-alumno">
        <div className="registro-contenedor">
          <form
            className="registro-formulario"
            onSubmit={registrar}
          >
            <img
              src="/logop.jpg"
              alt="Logo PROA"
              className="registro-logo"
            />

            <h1>Crear una cuenta</h1>

            <p className="registro-subtitulo">
              Registrate como Alumno
            </p>

            <p className="registro-instruccion">
              Completá tus datos para crear tu cuenta
            </p>

            {!esRegistroAlumno && (
              <p role="alert">
                El registro público es solamente para alumnos.
                Los profesores y administradores deben utilizar
                sus cuentas existentes.
              </p>
            )}

            {/* NOMBRE Y APELLIDO */}
            <div className="registro-fila">
              <div className="registro-campo">
                <label>Nombre</label>

                <div className="registro-input">
                  <span>👤</span>

                  <input
                    type="text"
                    placeholder="Tu nombre"
                    autoComplete="given-name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="registro-campo">
                <label>Apellido</label>

                <div className="registro-input">
                  <span>👤</span>

                  <input
                    type="text"
                    placeholder="Tu apellido"
                    autoComplete="family-name"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* CORREO ELECTRÓNICO */}
            <div className="registro-campo">
              <label>E-mail</label>

              <div className="registro-input">
                <span>✉</span>

                <input
                  type="email"
                  placeholder="Tu e-mail"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* USUARIO */}
            <div className="registro-campo">
              <label>Usuario</label>

              <div className="registro-input">
                <span>✉</span>

                <input
                  type="text"
                  placeholder="Elegí un usuario"
                  autoComplete="username"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* CONTRASEÑAS */}
            <div className="registro-fila">
              <div className="registro-campo">
                <label>Contraseña</label>

                <div className="registro-input">
                  <span>🔒</span>

                  <input
                    type="password"
                    placeholder="Contraseña"
                    autoComplete="new-password"
                    minLength={6}
                    value={contrasena}
                    onChange={(e) =>
                      setContrasena(e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="registro-campo">
                <label>Repetir contraseña</label>

                <div className="registro-input">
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
              </div>
            </div>

            {/* MENSAJE */}
            {mensaje && (
              <p
                role={error ? "alert" : "status"}
                aria-live="polite"
              >
                {mensaje}
              </p>
            )}

            {/* BOTÓN */}
            <button
              type="submit"
              className="btn-registrarse"
              disabled={cargando || !esRegistroAlumno}
            >
              {cargando ? "CREANDO CUENTA..." : "CREAR CUENTA"}
            </button>

            {/* LOGIN */}
            <p className="ya-registrado">
              ¿Ya tenés una cuenta?

              <button
                type="button"
                onClick={() => navigate("/login/alumno")}
              >
                Iniciá sesión
              </button>
            </p>
          </form>

          {/* PARTE DERECHA */}
          <div className="registro-bienvenida">
            <div className="registro-mensaje">
              <div className="registro-decoracion"></div>

              <h2>¡Bienvenido!</h2>

              <p>
                Creá tu cuenta para acceder
                <br />
                al sistema de gestión escolar.
              </p>

              <div className="registro-rol">
                ALUMNO
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registro;
