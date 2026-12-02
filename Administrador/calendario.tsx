
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Image as ImageIcon,
  LoaderCircle,
  Trash2,
  Upload,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "../global.css";

const cursos = [
  "1° Año",
  "2° Año",
  "3° Año",
  "4° Año",
  "5° Año",
  "6° Año",
];

type Horario = {
  curso: string;
  imagen_url: string;
  storage_path: string;
  actualizado_en?: string;
};

function CalendarioAdmin() {
  const navigate = useNavigate();

  const [curso, setCurso] = useState(cursos[0]);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const horarioActual = horarios.find(
    (horario) => horario.curso === curso
  );

  async function cargarHorarios() {
    setCargando(true);

    const { data, error } = await supabase
      .from("horarios_cursos")
      .select("curso, imagen_url, storage_path, actualizado_en");

    if (error) {
      setError("No se pudieron cargar los horarios: " + error.message);
    } else {
      setHorarios((data ?? []) as Horario[]);
    }

    setCargando(false);
  }

  useEffect(() => {
    cargarHorarios();
  }, []);

  async function guardarHorario() {
    if (!archivo) {
      setError("Seleccioná una imagen antes de guardar.");
      setMensaje("");
      return;
    }

    if (!archivo.type.startsWith("image/")) {
      setError("El archivo seleccionado debe ser una imagen.");
      return;
    }

    if (archivo.size > 10 * 1024 * 1024) {
      setError("La imagen no puede superar los 10 MB.");
      return;
    }

    setSubiendo(true);
    setError("");
    setMensaje("");

    let nuevaRuta = "";

    try {
      const horarioAnterior = horarios.find(
        (horario) => horario.curso === curso
      );

      const nombreSeguro = archivo.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      nuevaRuta = `${cursos.indexOf(curso) + 1}/${Date.now()}-${nombreSeguro}`;

      const { error: errorSubida } = await supabase.storage
        .from("horarios-cursos")
        .upload(nuevaRuta, archivo, {
          contentType: archivo.type,
          cacheControl: "3600",
          upsert: false,
        });


     if (errorSubida) {
  console.error("ERROR AL SUBIR IMAGEN:", errorSubida);
  alert("Error al subir la imagen: " + errorSubida.message);
  throw new Error(errorSubida.message);
}

      const { data: urlPublica } = supabase.storage
        .from("horarios-cursos")
        .getPublicUrl(nuevaRuta);

      const { error: errorTabla } = await supabase
        .from("horarios_cursos")
        .upsert(
          {
            curso,
            imagen_url: urlPublica.publicUrl,
            storage_path: nuevaRuta,
            actualizado_en: new Date().toISOString(),
          },
          { onConflict: "curso" }
        );

      if (errorTabla) {
        console.error("ERROR AL GUARDAR EN TABLA:", errorTabla);
        await supabase.storage
          .from("horarios-cursos")
          .remove([nuevaRuta]);

        nuevaRuta = "";
        throw new Error(errorTabla.message);
      }

      if (
        horarioAnterior?.storage_path &&
        horarioAnterior.storage_path !== nuevaRuta
      ) {
        const { error: errorBorrado } = await supabase.storage
          .from("horarios-cursos")
          .remove([horarioAnterior.storage_path]);

        if (errorBorrado) {
          setMensaje(
            "El horario se guardó, pero no se pudo borrar la imagen anterior."
          );
        }
      }

      setArchivo(null);

      if (!mensaje) {
        setMensaje(`El horario de ${curso} se guardó correctamente.`);
      }

      await cargarHorarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar el horario."
      );
    } finally {
      setSubiendo(false);
    }
  }

  async function eliminarHorario() {
    if (!horarioActual) return;

    const confirmar = window.confirm(
      `¿Querés eliminar el horario de ${curso}?`
    );

    if (!confirmar) return;

    setEliminando(true);
    setError("");
    setMensaje("");

    try {
      const { error: errorTabla } = await supabase
        .from("horarios_cursos")
        .delete()
        .eq("curso", curso);

      if (errorTabla) {
        throw new Error(errorTabla.message);
      }

      const { error: errorArchivo } = await supabase.storage
        .from("horarios-cursos")
        .remove([horarioActual.storage_path]);

      if (errorArchivo) {
        setError(
          "El registro se eliminó, pero no se pudo borrar la imagen: " +
            errorArchivo.message
        );
      } else {
        setMensaje(`Se eliminó el horario de ${curso}.`);
      }

      await cargarHorarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el horario."
      );
    } finally {
      setEliminando(false);
    }
  }

  return (
    
<div className="pagina-admin">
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
      Sistema de Gestion Escolar
    </div>

    <button
      className="volver-btn"
      onClick={() => navigate("/admin/inicio_admin")}
    >
      <span>↩</span>
      VOLVER
    </button>

  </header>



      {/* CONTENIDO DEL CALENDARIO */}
      <main className="calendario-admin">

        <section className="cal-admin-encabezado">
          <div>
            <span className="cal-admin-etiqueta">
              ADMINISTRACIÓN
            </span>

            <h1>Horarios escolares</h1>

            <p>
              Administrá los horarios semanales de los cursos.
              Podés cargar nuevas imágenes, actualizar las existentes
              y eliminar las que ya no necesitás.
            </p>
          </div>

          <div className="cal-admin-icono">
            <CalendarDays size={34} />
          </div>
        </section>

        <section className="cal-admin-contenido">
          <div className="cal-admin-titulo">
            <div>
              <h2>Administrar horarios</h2>
              <p>
                Seleccioná el curso que querés gestionar.
              </p>
            </div>

            <span className="cal-admin-contador">
              {horarios.length} de 6 cursos
            </span>
          </div>

          <label
            className="cal-admin-label"
            htmlFor="curso-horario"
          >
            Curso
          </label>

          <select
            id="curso-horario"
            className="cal-admin-select"
            value={curso}
            onChange={(e) => {
              setCurso(e.target.value);
              setArchivo(null);
              setError("");
              setMensaje("");
            }}
          >
            {cursos.map((nombreCurso) => (
              <option key={nombreCurso} value={nombreCurso}>
                {nombreCurso}
              </option>
            ))}
          </select>

          <div className="cal-admin-panel">
            <div className="cal-admin-panel-titulo">
              <ImageIcon size={22} />

              <div>
                <h3>Horario de {curso}</h3>
                <p>
                  {horarioActual
                    ? "Hay un horario guardado para este curso."
                    : "Todavía no se cargó un horario para este curso."}
                </p>
              </div>
            </div>

            {cargando ? (
              <div className="cal-admin-estado">
                <LoaderCircle
                  className="cal-admin-girando"
                  size={25}
                />
                <span>Cargando horarios...</span>
              </div>
            ) : horarioActual ? (
              <div className="cal-admin-vista">
                <img
                  src={horarioActual.imagen_url}
                  alt={`Horario de ${curso}`}
                />

                <p className="cal-admin-fecha">
                  Última actualización:{" "}
                  {horarioActual.actualizado_en
                    ? new Date(
                        horarioActual.actualizado_en
                      ).toLocaleString("es-AR")
                    : "Sin fecha disponible"}
                </p>
              </div>
            ) : (
              <div className="cal-admin-vacio">
                <CalendarDays size={38} />

                <strong>No hay un horario cargado</strong>

                <span>
                  Seleccioná una imagen para comenzar.
                </span>
              </div>
            )}

            <div className="cal-admin-subida">
              <label
                className="cal-admin-label"
                htmlFor="archivo-horario"
              >
                Imagen del horario
              </label>

              <input
                id="archivo-horario"
                className="cal-admin-archivo"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  setArchivo(e.target.files?.[0] ?? null);
                  setError("");
                  setMensaje("");
                }}
              />

              <p className="cal-admin-ayuda">
                Seleccioná una imagen del horario semanal.
                Tamaño máximo: 10 MB.
              </p>

              {archivo && (
                <p className="cal-admin-seleccionado">
                  Archivo seleccionado: {archivo.name}
                </p>
              )}

              <div className="cal-admin-acciones">
                <button
                  type="button"
                  className="cal-admin-btn cal-admin-btn-principal"
                  onClick={guardarHorario}
                  disabled={subiendo || cargando || eliminando}
                >
                  {subiendo ? (
                    <LoaderCircle
                      size={18}
                      className="cal-admin-girando"
                    />
                  ) : (
                    <Upload size={18} />
                  )}

                  {subiendo
                    ? "Guardando..."
                    : horarioActual
                      ? "Actualizar horario"
                      : "Guardar horario"}
                </button>

                {horarioActual && (
                  <button
                    type="button"
                    className="cal-admin-btn cal-admin-btn-eliminar"
                    onClick={eliminarHorario}
                    disabled={eliminando || subiendo}
                  >
                    {eliminando ? (
                      <LoaderCircle
                        size={18}
                        className="cal-admin-girando"
                      />
                    ) : (
                      <Trash2 size={18} />
                    )}

                    {eliminando
                      ? "Eliminando..."
                      : "Eliminar horario"}
                  </button>
                )}
              </div>
            </div>

            {mensaje && (
              <div className="cal-admin-mensaje cal-admin-exito">
                {mensaje}
              </div>
            )}

            {error && (
              <div className="cal-admin-mensaje cal-admin-error">
                {error}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default CalendarioAdmin;
