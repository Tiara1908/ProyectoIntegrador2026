import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Pencil,
  Save,
  X,
  Camera,
} from "lucide-react";

import "../global.css";
import { supabase } from "../lib/supabase";

const PerfilAlumno: React.FC = () => {
  const navigate = useNavigate();

  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [alumnoId, setAlumnoId] = useState<string | null>(null);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [curso, setCurso] = useState("");

  const [fotoUrl, setFotoUrl] = useState("");
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const inputFotoRef = useRef<HTMLInputElement>(null);

  // =========================================
  // CARGAR ALUMNO DESDE SUPABASE
  // =========================================

  useEffect(() => {
    cargarAlumno();
  }, []);

 
const cargarAlumno = async () => {
  setCargando(true);

  try {
    // Obtener el usuario que inició sesión
    const { data: sesion, error: errorSesion } =
      await supabase.auth.getUser();

    if (errorSesion || !sesion.user) {
      throw new Error("No se encontró una sesión activa.");
    }

    // Buscar el perfil del alumno
    const { data, error } = await supabase
      .from("perfiles")
    .select("id, nombre, apellido, email, rol, telefono, curso, foto_url")
      .eq("id", sesion.user.id)
      .eq("rol", "alumno")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      throw new Error("No se encontró el perfil del alumno.");
    }

    setAlumnoId(data.id);
    setNombre(
      `${data.nombre || ""} ${data.apellido || ""}`.trim()
    );
    setEmail(data.email || "");

   setTelefono(data.telefono || "");
  setCurso(data.curso || "");
  setFotoUrl(data.foto_url || "");

  } catch (error: any) {
    console.error("Error al cargar alumno:", error);
    alert("Error al cargar el perfil: " + error.message);
  } finally {
    setCargando(false);
  }
};


const subirFoto = async (archivo: File) => {
  if (!alumnoId) return;

  if (!archivo.type.startsWith("image/")) {
    alert("Seleccioná un archivo de imagen.");
    return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    alert("La imagen no puede superar los 5 MB.");
    return;
  }

  setSubiendoFoto(true);

  try {
    const { data: sesion, error: errorSesion } =
      await supabase.auth.getUser();

    if (errorSesion || !sesion.user) {
      throw new Error("No hay una sesión activa.");
    }

    const extension = archivo.name.split(".").pop()?.toLowerCase() || "jpg";
    const ruta = `${sesion.user.id}/${Date.now()}.${extension}`;

    const { error: errorSubida } = await supabase.storage
      .from("profile-photos")
      .upload(ruta, archivo, {
        contentType: archivo.type,
        upsert: false,
      });

    if (errorSubida) throw errorSubida;

    const { data: urlData } = supabase.storage
      .from("profile-photos")
      .getPublicUrl(ruta);

    const nuevaUrl = urlData.publicUrl;

    const { error: errorGuardar } = await supabase
      .from("perfiles")
      .update({ foto_url: nuevaUrl })
      .eq("id", sesion.user.id)
      .eq("rol", "alumno");

    if (errorGuardar) throw errorGuardar;

    setFotoUrl(nuevaUrl);
    alert("¡Foto de perfil actualizada!");

  } catch (error: any) {
    console.error("Error al subir foto:", error);
    alert("No se pudo subir la foto: " + error.message);
  } finally {
    setSubiendoFoto(false);
  }
};
  // =========================================
  // GUARDAR CAMBIOS EN SUPABASE
  // =========================================

 
const guardarCambios = async () => {
  if (!alumnoId) {
    alert("No se encontró el ID del alumno.");
    return;
  }

  setGuardando(true);

  try {
    const { data: sesion, error: errorSesion } =
      await supabase.auth.getUser();

    if (errorSesion || !sesion.user) {
      throw new Error("No hay una sesión activa.");
    }

    if (sesion.user.id !== alumnoId) {
      throw new Error("El usuario no coincide con el perfil.");
    }

    const partes = nombre.trim().split(/\s+/);
    const apellido = partes.length > 1 ? partes.pop() : "";
    const nombreActual = partes.join(" ");

    const { data, error } = await supabase
      .from("perfiles")
      .update({
  nombre: nombreActual,
  apellido: apellido,
  telefono: telefono,
  curso: curso
})
      .eq("id", alumnoId)
      .eq("rol", "alumno")
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error("No se pudo actualizar el perfil. Revisá RLS.");
    }

    alert("¡Los cambios se guardaron correctamente!");

    setEditando(false);
    await cargarAlumno();

  } catch (error: any) {
    console.error("Error al guardar:", error);
    alert("Error al guardar: " + error.message);
  } finally {
    setGuardando(false);
  }
};

  // =========================================
  // PANTALLA DE CARGA
  // =========================================

  if (cargando) {
    return (
      <div className="pagina">
        <main
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "70vh",
          }}
        >
          <h2>Cargando perfil...</h2>
        </main>
      </div>
    );
  }

  // =========================================
  // PÁGINA
  // =========================================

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

            <span>
              DESPEÑADEROS
            </span>
          </div>

        </div>

        <div className="titulo-sistema">
          PANEL DEL ALUMNO
        </div>

        <button
          className="volver-button"
          onClick={() => navigate("/alumno")}
        >
          Volver
        </button>

      </header>

      <nav className="navbar">

         <button onClick={() => navigate("/alumno")}>
          Inicio
        </button>

        <button onClick={() => navigate("/alumno/tareas")}>
          Tareas
        </button>

        <button onClick={() => navigate("/alumno/examenes")}>
          Exámenes
        </button>

        <button onClick={() => navigate("/alumno/avisos")}>
          Avisos
        </button>

        <button onClick={() => navigate("/alumno/paicor")}>
          Paicor
        </button>
        <button onClick={() => navigate("/alumno/calendario")}>
         Horario
        </button>

        

      </nav>

      <main className="alumno-perfil-contenido">

        <section className="alumno-perfil-encabezado">

          <div className="alumno-perfil-encabezado-contenido">

            <div className="alumno-perfil-icono-principal">
              <User />
            </div>

            <div>

              <span>
                ESPACIO DEL ALUMNO
              </span>

              <h2>
                Mi perfil
              </h2>

              <p>
                Consultá y modificá tus datos personales.
              </p>

            </div>

          </div>

        </section>

        <section className="alumno-perfil-contenedor">

          {/* =========================================
              PRESENTACIÓN
          ========================================= */}

          <div className="alumno-perfil-presentacion">

            <div className="alumno-perfil-avatar">
  {fotoUrl ? (
    <img
      src={fotoUrl}
      alt="Foto de perfil"
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        borderRadius: "50%",
      }}
    />
  ) : (
    <User />
  )}
</div>

<input
  ref={inputFotoRef}
  type="file"
  accept="image/*"
  hidden
  onChange={(e) => {
    const archivo = e.target.files?.[0];
    if (archivo) subirFoto(archivo);
    e.target.value = "";
  }}
/>

<button
  type="button"
  onClick={() => inputFotoRef.current?.click()}
  disabled={subiendoFoto}
  style={{
    marginBottom: "15px",
    padding: "8px 14px",
    border: "none",
    borderRadius: "7px",
    background: "#17395f",
    color: "white",
    cursor: "pointer",
    fontSize: "12px",
  }}
>
  <Camera size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
  {subiendoFoto ? "Subiendo foto..." : "Cambiar foto"}
</button>

            <h2>
              {nombre}
            </h2>

            <p>
              Alumno/a
            </p>

            <span>
              {curso}
            </span>

          </div>

          {/* =========================================
              DATOS
          ========================================= */}

          <div className="alumno-perfil-datos">

            <div className="alumno-perfil-seccion-titulo">

              <div>

                <h3>
                  Información personal
                </h3>

                <p>
                  Estos son los datos asociados a tu cuenta.
                </p>

              </div>

              {!editando ? (

                <button
                  className="alumno-editar-btn"
                  onClick={() => setEditando(true)}
                >
                  <Pencil />
                  Editar perfil
                </button>

              ) : (

                <button
                  className="alumno-cancelar-btn"
                  onClick={() => {
                    setEditando(false);
                    cargarAlumno();
                  }}
                >
                  <X />
                  Cancelar
                </button>

              )}

            </div>

            {/* NOMBRE */}

            <div className="alumno-perfil-campo">

              <div className="alumno-perfil-campo-icono">
                <User />
              </div>

              <div className="alumno-perfil-campo-info">

                <label>
                  Nombre completo
                </label>

                {editando ? (

                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) =>
                      setNombre(e.target.value)
                    }
                  />

                ) : (

                  <strong>
                    {nombre}
                  </strong>

                )}

              </div>

            </div>

            {/* EMAIL */}

            <div className="alumno-perfil-campo">

              <div className="alumno-perfil-campo-icono">
                <Mail />
              </div>

              <div className="alumno-perfil-campo-info">

                <label>
                  Correo electrónico
                </label>

                {editando ? (

                  <input
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                  />

                ) : (

                  <strong>
                    {email}
                  </strong>

                )}

              </div>

            </div>

            {/* TELÉFONO */}

            <div className="alumno-perfil-campo">

              <div className="alumno-perfil-campo-icono">
                <Phone />
              </div>

              <div className="alumno-perfil-campo-info">

                <label>
                  Teléfono
                </label>

                {editando ? (

                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) =>
                      setTelefono(e.target.value)
                    }
                  />

                ) : (

                  <strong>
                    {telefono}
                  </strong>

                )}

              </div>

            </div>

            {/* CURSO */}

            <div className="alumno-perfil-campo">

              <div className="alumno-perfil-campo-icono">
                <GraduationCap />
              </div>

              <div className="alumno-perfil-campo-info">

                <label>
                  Curso
                </label>

                {editando ? (

                  <input
                    type="text"
                    value={curso}
                    onChange={(e) =>
                      setCurso(e.target.value)
                    }
                  />

                ) : (

                  <strong>
                    {curso}
                  </strong>

                )}

              </div>

            </div>

            {/* BOTÓN GUARDAR */}
{editando && (
  <div className="alumno-perfil-guardar">
   <button
  type="button"
  className="alumno-guardar-btn"
  disabled={guardando}
  onClick={guardarCambios}
>
  <Save />
  {guardando ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
</button>
  </div>
)}

          </div>

        </section>

      </main>

      <footer className="footer">

        <div className="copyright">
          © 2026 PROA Despeñaderos · Todos los derechos reservados
        </div>

      </footer>

    </div>
  );
};

export default PerfilAlumno;