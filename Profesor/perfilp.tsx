import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  Phone,
  BookOpen,
  Pencil,
  Save,
  X,
  Camera,
} from "lucide-react";

import "../global.css";
import { supabase } from "../lib/supabase";

const PerfilProfesor: React.FC = () => {
  const navigate = useNavigate();

  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

const [profesorId, setProfesorId] = useState<string | null>(null);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [materia, setMateria] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
const [subiendoFoto, setSubiendoFoto] = useState(false);
const inputFotoRef = useRef<HTMLInputElement>(null);

  // =========================================
  // CARGAR DATOS DEL PROFESOR
  // =========================================

  useEffect(() => {
    cargarProfesor();
  }, []);

 
const cargarProfesor = async () => {
  setCargando(true);

  try {
    const { data: sesion, error: errorSesion } =
      await supabase.auth.getUser();

    if (errorSesion || !sesion.user) {
      throw new Error("No se encontró una sesión activa.");
    }

    const { data, error } = await supabase
      .from("perfiles")
      .select("id, nombre, apellido, email, rol, telefono, materia, foto_url")
      .eq("id", sesion.user.id)
      .eq("rol", "profesor")
      .maybeSingle();

    console.log("PERFIL DEL PROFESOR:", data);
    console.log("ERROR:", error);

    if (error) throw error;

    if (!data) {
      throw new Error("No se encontró el perfil del profesor.");
    }

    setProfesorId(data.id);

    setNombre(
      `${data.nombre || ""} ${data.apellido || ""}`.trim()
    );

    setEmail(data.email || "");
    setTelefono(data.telefono || "");
    setMateria(data.materia || "");
    setFotoUrl(data.foto_url || "");

  } catch (error: any) {
    console.error("Error al cargar profesor:", error);
    alert("Error al cargar el perfil: " + error.message);
  } finally {
    setCargando(false);
  }
};

const subirFoto = async (archivo: File) => {
  if (!profesorId) return;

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
      .eq("rol", "profesor");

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
  // GUARDAR CAMBIOS
  // =========================================

  
const guardarCambios = async () => {
  if (!profesorId) {
    alert("No se encontró el ID del profesor.");
    return;
  }

  setGuardando(true);

  try {
    const { data: sesion, error: errorSesion } =
      await supabase.auth.getUser();

    if (errorSesion || !sesion.user) {
      throw new Error("No hay una sesión activa.");
    }

    if (sesion.user.id !== profesorId) {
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
        email: email,
        telefono: telefono,
        materia: materia
      })
      .eq("id", profesorId)
      .eq("rol", "profesor")
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error(
        "No se pudo actualizar el perfil. Revisá las políticas RLS."
      );
    }

    alert("¡Los cambios se guardaron correctamente!");

    setEditando(false);
    await cargarProfesor();

  } catch (error: any) {
    console.error("Error al guardar:", error);
    alert("Error al guardar: " + error.message);
  } finally {
    setGuardando(false);
  }
};


  // =========================================
  // CANCELAR EDICIÓN
  // =========================================

  const cancelarEdicion = () => {
    setEditando(false);
    cargarProfesor();
  };

  // =========================================
  // CARGANDO
  // =========================================

  if (cargando) {
    return (
      <div className="pagina">
        <main
          style={{
            minHeight: "70vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <h2>Cargando perfil del profesor...</h2>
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
            <span>DESPEÑADEROS</span>
          </div>
        </div>

        <div className="titulo-sistema">
          PANEL DEL PROFESOR
        </div>

        <button
          className="volver-button"
          onClick={() => navigate("/profesor")}
        >
          Volver
        </button>

      </header>

      <nav className="navbar">
        <button
          onClick={() => navigate("/profesor")}
        >
          Inicio
        </button>

        <button
          onClick={() => navigate("/profesor/tareas")}
        >
          Tareas
        </button>

        <button
          onClick={() => navigate("/profesor/examenes")}
        >
          Exámenes
        </button>

        <button
          onClick={() => navigate("/profesor/avisos")}
        >
          Avisos
        </button>

        <button
          className="activo"
          onClick={() => navigate("/profesor/entregas")}
        >
          Entregas
        </button>

        

        <button
          onClick={() => navigate("/profesor/perfil")}
        >
          Perfil
        </button>
      </nav>

      <main className="profesor-perfil-contenido">

        <section className="perfil-encabezado">
          <div className="perfil-encabezado-contenido">

            <div className="perfil-icono-principal">
              <User />
            </div>

            <div>
              <span>ESPACIO DOCENTE</span>

              <h2>Mi perfil</h2>

              <p>
                Consultá y modificá tus datos personales.
              </p>
            </div>

          </div>
        </section>

        <section className="perfil-contenedor">

          <div className="perfil-presentacion">
<div className="perfil-avatar">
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

            <div>
              <h2>{nombre}</h2>
              <p>Profesor/a</p>
              <span>{materia}</span>
            </div>

          </div>

          <div className="perfil-datos">

            <div className="perfil-seccion-titulo">

              <div>
                <h3>Información personal</h3>

                <p>
                  Estos son los datos asociados a tu cuenta.
                </p>
              </div>

              {!editando ? (
                <button
                  type="button"
                  className="editar-perfil-btn"
                  onClick={() => setEditando(true)}
                >
                  <Pencil />
                  Editar perfil
                </button>
              ) : (
                <button
                  type="button"
                  className="cancelar-perfil-btn"
                  onClick={cancelarEdicion}
                  disabled={guardando}
                >
                  <X />
                  Cancelar
                </button>
              )}

            </div>

            {/* NOMBRE */}

            <div className="perfil-campo">

              <div className="perfil-campo-icono">
                <User />
              </div>

              <div className="perfil-campo-info">
                <label>Nombre completo</label>

                {editando ? (
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                ) : (
                  <strong>{nombre}</strong>
                )}
              </div>

            </div>

            {/* EMAIL */}

            <div className="perfil-campo">

              <div className="perfil-campo-icono">
                <Mail />
              </div>

              <div className="perfil-campo-info">
                <label>Correo electrónico</label>

                {editando ? (
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                ) : (
                  <strong>{email}</strong>
                )}
              </div>

            </div>

            {/* TELÉFONO */}

            <div className="perfil-campo">

              <div className="perfil-campo-icono">
                <Phone />
              </div>

              <div className="perfil-campo-info">
                <label>Teléfono</label>

                {editando ? (
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                ) : (
                  <strong>{telefono}</strong>
                )}
              </div>

            </div>

            {/* MATERIA */}

            <div className="perfil-campo">

              <div className="perfil-campo-icono">
                <BookOpen />
              </div>

              <div className="perfil-campo-info">
                <label>Materia principal</label>

                {editando ? (
                  <input
                    type="text"
                    value={materia}
                    onChange={(e) => setMateria(e.target.value)}
                  />
                ) : (
                  <strong>{materia}</strong>
                )}
              </div>

            </div>

            {/* GUARDAR */}

            {editando && (
              <div className="perfil-guardar">
                <button
                  type="button"
                  className="guardar-perfil-btn"
                  onClick={guardarCambios}
                  disabled={guardando}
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

export default PerfilProfesor;