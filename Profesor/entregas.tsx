
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Inbox,
  CheckCircle2,
  Clock3,
  Eye,
  Trash2,
  X,
  FileText,
  Download,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  BookOpen,
  MessageSquare,
  Save,
  Star,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "../global.css";

interface ArchivoEntrega {
  id: number;
  archivo_nombre: string;
  archivo_path: string;
  fecha_entrega: string;
  estado: string;
}

interface TareaDB {
  id: number;
  titulo: string;
  materia: string;
  curso: string;
}

interface PerfilDB {
  id: string;
  nombre: string;
  apellido: string;
  curso: string | null;
}

interface CorreccionDB {
  tarea_id: number;
  alumno_id: string;
  nota: number | null;
  comentario_profesor: string | null;
  comentario_alumno: string | null;
}

interface Entrega {
  id: string;
  tarea_id: number;
  alumno_id: string;
  alumno: string;
  curso: string;
  tarea: string;
  materia: string;
  fecha: string;
  estado: "Pendiente" | "Corregida";
  archivos: ArchivoEntrega[];
  nota: number | null;
  comentario_profesor: string;
  comentario_alumno: string;
}

const EntregasProfesor: React.FC = () => {
  const navigate = useNavigate();

  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [filtro, setFiltro] = useState<
    "Todas" | "Pendiente" | "Corregida"
  >("Todas");

  const [entregaSeleccionada, setEntregaSeleccionada] =
    useState<Entrega | null>(null);

  const [nota, setNota] = useState("");
  const [comentarioProfesor, setComentarioProfesor] = useState("");

  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState("");
  const [materiaProfesor, setMateriaProfesor] = useState("");
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [abriendoId, setAbriendoId] = useState<number | null>(null);

  useEffect(() => {
    void cargarEntregas();
  }, []);

  const mostrarFecha = (fecha: string) => {
    if (!fecha) return "Sin fecha";

    return new Date(fecha).toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  // =========================================
  // CARGAR ENTREGAS Y CORRECCIONES
  // =========================================

  
const cargarEntregas = async () => {
  setCargando(true);
  setActualizando(true);
  setErrorCarga("");

  try {
    const { data: usuarioData, error: usuarioError } =
      await supabase.auth.getUser();

    if (usuarioError || !usuarioData.user) {
      throw new Error("No se pudo identificar al profesor.");
    }

    const usuarioId = usuarioData.user.id;

    const { data: perfil, error: perfilError } = await supabase
      .from("perfiles")
      .select("id, rol, materia")
      .eq("id", usuarioId)
      .single();

    if (perfilError) throw perfilError;

    if (perfil?.rol !== "profesor") {
      throw new Error("Esta sección está disponible para profesores.");
    }

    if (!perfil.materia) {
      throw new Error("Tu usuario todavía no tiene una materia asignada.");
    }

    const materia = String(perfil.materia).trim();
    setMateriaProfesor(materia);

    // Obtener las tareas de la materia del profesor.
    const { data: tareasData, error: tareasError } = await supabase
      .from("tareas")
      .select("id, titulo, materia, curso")
      .eq("materia", materia);

    if (tareasError) throw tareasError;

    const tareas = (tareasData || []) as TareaDB[];

    if (tareas.length === 0) {
      setEntregas([]);
      return;
    }

    const idsTareas = tareas.map((tarea) => tarea.id);

    // Obtener los archivos enviados.
    const { data: entregasData, error: entregasError } = await supabase
      .from("entregas")
      .select("*")
      .in("tarea_id", idsTareas)
      .order("fecha_entrega", { ascending: false });

    if (entregasError) throw entregasError;

    const archivosDB = (entregasData || []) as ArchivoEntrega[];

    // Obtener los comentarios y las correcciones.
    const { data: correccionesData, error: correccionesError } =
      await supabase
        .from("correcciones_tareas")
        .select("*")
        .in("tarea_id", idsTareas);

    if (correccionesError) throw correccionesError;

    const correcciones = (correccionesData || []) as CorreccionDB[];

    // Reunir los alumnos que aparecen en archivos o comentarios.
    const idsAlumnos = [
      ...new Set([
        ...archivosDB.map((archivo: any) => archivo.alumno_id as string),
        ...correcciones.map((correccion) => correccion.alumno_id),
      ]),
    ];

    if (idsAlumnos.length === 0) {
      setEntregas([]);
      return;
    }

    // Obtener los perfiles de esos alumnos.
    const { data: perfilesData, error: perfilesError } = await supabase
      .from("perfiles")
      .select("id, nombre, apellido, curso")
      .in("id", idsAlumnos);

    if (perfilesError) throw perfilesError;

    const perfiles = (perfilesData || []) as PerfilDB[];

    const mapaTareas = new Map(
      tareas.map((tarea) => [tarea.id, tarea])
    );

    const mapaPerfiles = new Map(
      perfiles.map((perfil) => [perfil.id, perfil])
    );

    const mapaCorrecciones = new Map(
      correcciones.map((correccion) => [
        `${correccion.tarea_id}-${correccion.alumno_id}`,
        correccion,
      ])
    );

    const grupos = new Map<string, Entrega>();

    // Crear primero los grupos a partir de los comentarios.
    // Así también aparecen los comentarios enviados sin archivos.
    correcciones.forEach((correccion) => {
      const tarea = mapaTareas.get(correccion.tarea_id);
      const alumno = mapaPerfiles.get(correccion.alumno_id);

      if (!tarea) return;

      const clave = `${correccion.tarea_id}-${correccion.alumno_id}`;

      grupos.set(clave, {
        id: clave,
        tarea_id: correccion.tarea_id,
        alumno_id: correccion.alumno_id,
        alumno: alumno
          ? `${alumno.nombre || ""} ${alumno.apellido || ""}`.trim() ||
            "Alumno"
          : "Alumno",
        curso: alumno?.curso || tarea.curso || "Sin curso",
        tarea: tarea.titulo,
        materia: tarea.materia,
        fecha: "",
        estado:
          correccion.nota !== null &&
          correccion.nota !== undefined
            ? "Corregida"
            : "Pendiente",
        archivos: [],
        nota: correccion.nota ?? null,
        comentario_profesor: correccion.comentario_profesor || "",
        comentario_alumno: correccion.comentario_alumno || "",
      });
    });

    // Agregar los archivos a los grupos correspondientes.
    archivosDB.forEach((archivo: any) => {
      const tarea = mapaTareas.get(archivo.tarea_id);
      const alumno = mapaPerfiles.get(archivo.alumno_id);

      if (!tarea) return;

      const clave = `${archivo.tarea_id}-${archivo.alumno_id}`;
      const correccion = mapaCorrecciones.get(clave);

      if (!grupos.has(clave)) {
        grupos.set(clave, {
          id: clave,
          tarea_id: archivo.tarea_id,
          alumno_id: archivo.alumno_id,
          alumno: alumno
            ? `${alumno.nombre || ""} ${alumno.apellido || ""}`.trim() ||
              "Alumno"
            : "Alumno",
          curso: alumno?.curso || tarea.curso || "Sin curso",
          tarea: tarea.titulo,
          materia: tarea.materia,
          fecha: archivo.fecha_entrega,
          estado:
            correccion?.nota !== null &&
            correccion?.nota !== undefined
              ? "Corregida"
              : "Pendiente",
          archivos: [],
          nota: correccion?.nota ?? null,
          comentario_profesor: correccion?.comentario_profesor || "",
          comentario_alumno: correccion?.comentario_alumno || "",
        });
      }

      const grupo = grupos.get(clave)!;

      grupo.archivos.push(archivo);

      if (
        !grupo.fecha ||
        new Date(archivo.fecha_entrega).getTime() >
          new Date(grupo.fecha).getTime()
      ) {
        grupo.fecha = archivo.fecha_entrega;
      }
    });

    setEntregas(Array.from(grupos.values()));
  } catch (error) {
    console.error("Error al cargar entregas:", error);

    setErrorCarga(
      error instanceof Error
        ? error.message
        : "No se pudieron cargar las entregas."
    );

    setEntregas([]);
  } finally {
    setCargando(false);
    setActualizando(false);
  }
};


  // =========================================
  // ABRIR UNA CORRECCIÓN
  // =========================================

  const seleccionarEntrega = (entrega: Entrega) => {
    setEntregaSeleccionada(entrega);
    setNota(
      entrega.nota !== null ? String(entrega.nota) : ""
    );
    setComentarioProfesor(entrega.comentario_profesor);
  };

  // =========================================
  // GUARDAR NOTA Y DEVOLUCIÓN
  // =========================================

  const guardarCorreccion = async () => {
    if (!entregaSeleccionada) return;

    if (nota.trim() === "") {
      alert("Ingresá una nota del 0 al 10.");
      return;
    }

    const notaNumerica = Number(nota);

    if (
      !Number.isFinite(notaNumerica) ||
      notaNumerica < 0 ||
      notaNumerica > 10
    ) {
      alert("La nota debe ser un número entre 0 y 10.");
      return;
    }

    setGuardando(true);

    try {
      const { error } = await supabase
        .from("correcciones_tareas")
        .upsert(
          {
            tarea_id: entregaSeleccionada.tarea_id,
            alumno_id: entregaSeleccionada.alumno_id,
            nota: notaNumerica,
            comentario_profesor: comentarioProfesor.trim(),
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "tarea_id,alumno_id",
          }
        );

      if (error) throw error;

      // Marcar todos los archivos de esa tarea como corregidos.
      const { error: estadoError } = await supabase
        .from("entregas")
        .update({ estado: "Corregida" })
        .eq("tarea_id", entregaSeleccionada.tarea_id)
        .eq("alumno_id", entregaSeleccionada.alumno_id);

      if (estadoError) throw estadoError;

      const actualizada: Entrega = {
        ...entregaSeleccionada,
        nota: notaNumerica,
        comentario_profesor: comentarioProfesor.trim(),
        estado: "Corregida",
      };

      setEntregas((anteriores) =>
        anteriores.map((item) =>
          item.id === actualizada.id ? actualizada : item
        )
      );

      setEntregaSeleccionada(actualizada);

      alert("La corrección se guardó correctamente.");
    } catch (error) {
      console.error("Error al guardar corrección:", error);

      alert(
        error instanceof Error
          ? `No se pudo guardar la corrección: ${error.message}`
          : "No se pudo guardar la corrección."
      );
    } finally {
      setGuardando(false);
    }
  };

  // =========================================
  // ABRIR ARCHIVO
  // =========================================

  const abrirArchivo = async (archivo: ArchivoEntrega) => {
    setAbriendoId(archivo.id);

    try {
      const { data, error } = await supabase.storage
        .from("entregas")
        .createSignedUrl(archivo.archivo_path, 60 * 60);

      if (error) throw error;

      if (!data?.signedUrl) {
        throw new Error("No se pudo generar el enlace del archivo.");
      }

      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Error al abrir archivo:", error);

      alert(
        error instanceof Error
          ? `No se pudo abrir el archivo: ${error.message}`
          : "No se pudo abrir el archivo."
      );
    } finally {
      setAbriendoId(null);
    }
  };

  // =========================================
  // ELIMINAR UN ARCHIVO
  // =========================================

  const eliminarArchivo = async (
    entrega: Entrega,
    archivo: ArchivoEntrega
  ) => {
    const confirmar = window.confirm(
      `¿Querés eliminar el archivo "${archivo.archivo_nombre}"?`
    );

    if (!confirmar) return;

    setProcesandoId(archivo.id);

    try {
      const { error: errorArchivo } = await supabase.storage
        .from("entregas")
        .remove([archivo.archivo_path]);

      if (errorArchivo) throw errorArchivo;

      const { error: errorBD } = await supabase
        .from("entregas")
        .delete()
        .eq("id", archivo.id);

      if (errorBD) throw errorBD;

      const archivosRestantes = entrega.archivos.filter(
        (item) => item.id !== archivo.id
      );

      if (archivosRestantes.length === 0) {
        setEntregas((anteriores) =>
          anteriores.filter((item) => item.id !== entrega.id)
        );
        setEntregaSeleccionada(null);
      } else {
        const actualizada = {
          ...entrega,
          archivos: archivosRestantes,
        };

        setEntregas((anteriores) =>
          anteriores.map((item) =>
            item.id === entrega.id ? actualizada : item
          )
        );

        setEntregaSeleccionada((anterior) =>
          anterior?.id === entrega.id ? actualizada : anterior
        );
      }

      alert("El archivo se eliminó correctamente.");
    } catch (error) {
      console.error("Error al eliminar archivo:", error);

      alert(
        error instanceof Error
          ? `No se pudo eliminar el archivo: ${error.message}`
          : "No se pudo eliminar el archivo."
      );
    } finally {
      setProcesandoId(null);
    }
  };

  // =========================================
  // FILTROS
  // =========================================

  const entregasFiltradas = entregas.filter((entrega) => {
    if (filtro === "Todas") return true;
    return entrega.estado === filtro;
  });

  const totalEntregas = entregas.length;

  const pendientes = entregas.filter(
    (entrega) => entrega.estado === "Pendiente"
  ).length;

  const corregidas = entregas.filter(
    (entrega) => entrega.estado === "Corregida"
  ).length;

  // =========================================
  // PANTALLA
  // =========================================

  return (
    <div className="pagina">
      <header className="header">
        <div className="logo-section">
          <img src="/logop.jpg" alt="Logo PROA" className="logo" />

          <div className="logo-text">
            <h1>PROA</h1>
            <span>DESPEÑADEROS</span>
          </div>
        </div>

        <div className="titulo-sistema">PANEL DEL PROFESOR</div>

        <button
          className="volver-button"
          onClick={() => navigate("/profesor")}
        >
          Volver
        </button>
      </header>

      <nav className="navbar">
        <button onClick={() => navigate("/profesor")}>Inicio</button>
        <button onClick={() => navigate("/profesor/tareas")}>Tareas</button>
        <button onClick={() => navigate("/profesor/examenes")}>Exámenes</button>
        <button onClick={() => navigate("/profesor/avisos")}>Avisos</button>
        <button
          className="activo"
          onClick={() => navigate("/profesor/entregas")}
        >
          Entregas
        </button>
        <button onClick={() => navigate("/profesor/perfil")}>Perfil</button>
      </nav>

      <main className="profesor-entregas-contenido">
        <section className="entregas-encabezado">
          <div className="entregas-titulo">
            <div className="entregas-icono-principal">
              <Inbox />
            </div>

            <div>
              <span>ESPACIO DOCENTE</span>
              <h2>Entregas</h2>
              <p>Revisá y corregí los trabajos enviados por tus alumnos.</p>

              {materiaProfesor && (
                <div className="entregas-materia-asignada">
                  <BookOpen size={15} />
                  Materia: {materiaProfesor}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="entregas-resumen">
          <div className="entrega-resumen-card">
            <div className="resumen-icono azul"><Inbox /></div>
            <div>
              <span>TOTAL</span>
              <strong>{totalEntregas}</strong>
              <p>Entregas recibidas</p>
            </div>
          </div>

          <div className="entrega-resumen-card">
            <div className="resumen-icono rojo"><Clock3 /></div>
            <div>
              <span>PENDIENTES</span>
              <strong>{pendientes}</strong>
              <p>Para corregir</p>
            </div>
          </div>

          <div className="entrega-resumen-card">
            <div className="resumen-icono verde"><CheckCircle2 /></div>
            <div>
              <span>CORREGIDAS</span>
              <strong>{corregidas}</strong>
              <p>Trabajos revisados</p>
            </div>
          </div>
        </section>

        <section className="entregas-filtros">
          <div>
            <h2>Entregas recibidas</h2>
            <p>Una entrega por alumno y tarea, con todos sus archivos.</p>
          </div>

          <div className="filtros-botones">
            <button
              className={filtro === "Todas" ? "filtro-activo" : ""}
              onClick={() => setFiltro("Todas")}
            >
              Todas
            </button>

            <button
              className={filtro === "Pendiente" ? "filtro-activo" : ""}
              onClick={() => setFiltro("Pendiente")}
            >
              Pendientes
            </button>

            <button
              className={filtro === "Corregida" ? "filtro-activo" : ""}
              onClick={() => setFiltro("Corregida")}
            >
              Corregidas
            </button>
          </div>
        </section>

        <section className="lista-entregas">
          {cargando ? (
            <div className="sin-entregas">
              <RefreshCw className="icono-cargando" />
              <h3>Cargando entregas...</h3>
            </div>
          ) : errorCarga ? (
            <div className="sin-entregas">
              <AlertCircle />
              <h3>No se pudieron cargar las entregas</h3>
              <p>{errorCarga}</p>
              <button onClick={() => void cargarEntregas()}>
                Intentar nuevamente
              </button>
            </div>
          ) : entregasFiltradas.length === 0 ? (
            <div className="sin-entregas">
              <Inbox />
              <h3>No hay entregas</h3>
              <p>
                {filtro === "Todas"
                  ? "Todavía no recibiste trabajos de tus alumnos."
                  : `No hay entregas ${filtro.toLowerCase()}.`}
              </p>
            </div>
          ) : (
            entregasFiltradas.map((entrega) => (
              <article className="entrega-card" key={entrega.id}>
                <div className="entrega-card-icono">
                  <FileText />
                </div>

                <div className="entrega-card-contenido">
                  <div className="entrega-card-arriba">
                    <span className="entrega-materia">
                      {entrega.materia}
                    </span>

                    <span
                      className={
                        entrega.estado === "Corregida"
                          ? "estado-entrega corregida"
                          : "estado-entrega pendiente"
                      }
                    >
                      {entrega.estado === "Corregida" ? (
                        <><CheckCircle2 /> Corregida</>
                      ) : (
                        <><Clock3 /> Pendiente</>
                      )}
                    </span>
                  </div>

                  <h3>{entrega.tarea}</h3>

                  <p className="entrega-alumno">
                    <strong>{entrega.alumno}</strong>
                    <span>{entrega.curso}</span>
                  </p>

                  <div className="entrega-datos">
                    <span>
                      <CalendarDays size={14} />
                      {mostrarFecha(entrega.fecha)}
                    </span>
                    <span>
                      <FileText size={14} />
                      {entrega.archivos.length} archivos
                    </span>
                  </div>

                  {entrega.estado === "Corregida" && (
                    <div className="entrega-nota-resumen">
                      <Star size={16} />
                      Nota: <strong>{entrega.nota}/10</strong>
                    </div>
                  )}
                </div>

                <div className="entrega-acciones">
                  <button
                    className="ver-entrega-btn"
                    onClick={() => seleccionarEntrega(entrega)}
                    title="Ver y corregir entrega"
                  >
                    <Eye />
                    <span>Ver y corregir</span>
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        <div className="entregas-actualizar">
          <button
            type="button"
            onClick={() => void cargarEntregas()}
            disabled={actualizando}
          >
            <RefreshCw
              size={16}
              className={actualizando ? "icono-cargando" : ""}
            />
            {actualizando ? "Actualizando..." : "Actualizar entregas"}
          </button>
        </div>
      </main>

      {/* MODAL DE CORRECCIÓN */}

      {entregaSeleccionada && (
        <div className="modal-entrega-fondo">
          <div className="modal-entrega modal-correccion-ampliado">
            <div className="modal-entrega-header">
              <div>
                <span>CORRECCIÓN DE LA TAREA</span>
                <h2>{entregaSeleccionada.tarea}</h2>
              </div>

              <button
                className="cerrar-modal-entrega"
                onClick={() => setEntregaSeleccionada(null)}
              >
                <X />
              </button>
            </div>

            <div className="modal-entrega-contenido">
              <div className="modal-dato">
                <span>Alumno</span>
                <strong>{entregaSeleccionada.alumno}</strong>
              </div>

              <div className="modal-dato">
                <span>Curso</span>
                <strong>{entregaSeleccionada.curso}</strong>
              </div>

              <div className="modal-dato">
                <span>Materia</span>
                <strong>{entregaSeleccionada.materia}</strong>
              </div>

              <div className="modal-dato">
                <span>Último envío</span>
                <strong>{mostrarFecha(entregaSeleccionada.fecha)}</strong>
              </div>

              <div className="correccion-seccion">
                <h3><FileText size={19} /> Archivos entregados</h3>

                {entregaSeleccionada.archivos.map((archivo) => (
                  <div className="archivo-entregado" key={archivo.id}>
                    <div className="archivo-entregado-icono">
                      <FileText size={21} />
                    </div>

                    <div className="archivo-entregado-datos">
                      <strong>{archivo.archivo_nombre}</strong>
                      <small>{mostrarFecha(archivo.fecha_entrega)}</small>
                    </div>

                    <button
                      type="button"
                      className="descargar-entrega-btn"
                      onClick={() => void abrirArchivo(archivo)}
                      disabled={abriendoId === archivo.id}
                      title="Abrir archivo"
                    >
                      {abriendoId === archivo.id ? (
                        <RefreshCw className="icono-cargando" />
                      ) : (
                        <Download />
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn-eliminar-archivo"
                      onClick={() =>
                        void eliminarArchivo(entregaSeleccionada, archivo)
                      }
                      disabled={procesandoId === archivo.id}
                      title="Eliminar archivo"
                    >
                      {procesandoId === archivo.id ? (
                        <RefreshCw className="icono-cargando" />
                      ) : (
                        <Trash2 />
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="correccion-seccion">
                <h3>
                  <MessageSquare size={19} />
                  Comentario del alumno
                </h3>

                <div className="comentario-alumno-recibido">
                  {entregaSeleccionada.comentario_alumno.trim()
                    ? entregaSeleccionada.comentario_alumno
                    : "El alumno no agregó ningún comentario."}
                </div>
              </div>

              <div className="correccion-seccion">
                <h3>
                  <Star size={19} />
                  Nota de la tarea
                </h3>

                <label className="campo-correccion-label" htmlFor="nota-entrega">
                  Calificación (del 0 al 10)
                </label>

                <input
                  id="nota-entrega"
                  className="campo-nota-entrega"
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  placeholder="Ejemplo: 8"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  disabled={guardando}
                />
              </div>

              <div className="correccion-seccion">
                <h3>
                  <MessageSquare size={19} />
                  Devolución de la profesora
                </h3>

                <label
                  className="campo-correccion-label"
                  htmlFor="comentario-profesor"
                >
                  Comentarios sobre el trabajo
                </label>

                <textarea
                  id="comentario-profesor"
                  className="campo-comentario-profesor"
                  rows={5}
                  placeholder="Escribí una devolución para el alumno..."
                  value={comentarioProfesor}
                  onChange={(e) => setComentarioProfesor(e.target.value)}
                  disabled={guardando}
                />
              </div>

              <div
                className={
                  entregaSeleccionada.estado === "Corregida"
                    ? "modal-estado corregida"
                    : "modal-estado pendiente"
                }
              >
                {entregaSeleccionada.estado === "Corregida" ? (
                  <><CheckCircle2 /> Esta tarea ya fue corregida. Podés modificar su nota o devolución.</>
                ) : (
                  <><Clock3 /> Esta tarea todavía está pendiente de corrección.</>
                )}
              </div>
            </div>

            <div className="modal-entrega-footer">
              <button
                className="modal-corregir-btn"
                onClick={() => void guardarCorreccion()}
                disabled={guardando}
              >
                {guardando ? (
                  <><RefreshCw className="icono-cargando" /> Guardando...</>
                ) : (
                  <><Save /> GUARDAR CORRECCIÓN</>
                )}
              </button>

              <button
                className="modal-cerrar-btn"
                onClick={() => setEntregaSeleccionada(null)}
                disabled={guardando}
              >
                CERRAR
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="copyright">
          © 2026 PROA Despeñaderos · Todos los derechos reservados
        </div>
      </footer>
    </div>
  );
};

export default EntregasProfesor;
