
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  Paperclip,
  RefreshCw,
  Trash2,
  X,
  Files,
  MessageSquare,
  Send,
  Star,
  Lock,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "../global.css";

interface Tarea {
  id: number;
  materia: string;
  curso: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  created_at?: string;
}

interface Entrega {
  id: number;
  tarea_id: number;
  alumno_id: string;
  archivo_nombre: string;
  archivo_path: string;
  fecha_entrega: string;
  estado: string;
}

interface Correccion {
  id: number;
  tarea_id: number;
  alumno_id: string;
  nota: number | null;
  comentario_profesor: string;
  comentario_alumno: string;
  updated_at: string;
}

const Tareas: React.FC = () => {
  const navigate = useNavigate();

  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [archivos, setArchivos] = useState<Record<number, File[]>>({});

  const [comentarios, setComentarios] = useState<Record<number, string>>({});
  const [comentariosGuardados, setComentariosGuardados] = useState<
    Record<number, string>
  >({});
  const [correcciones, setCorrecciones] = useState<
    Record<number, Correccion>
  >({});

  const [enviandoId, setEnviandoId] = useState<number | null>(null);
  const [guardandoComentarioId, setGuardandoComentarioId] =
    useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const [usuarioId, setUsuarioId] = useState("");
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  useEffect(() => {
    void cargarTareas();
  }, []);

  // =========================================
  // CARGAR TAREAS, ENTREGAS Y CORRECCIONES
  // =========================================

  const cargarTareas = async () => {
    setCargando(true);
    setErrorCarga("");

    try {
      const { data: usuarioData, error: usuarioError } =
        await supabase.auth.getUser();

      if (usuarioError || !usuarioData.user) {
        throw new Error("No se pudo identificar al alumno.");
      }

      const idAlumno = usuarioData.user.id;
      setUsuarioId(idAlumno);

      const { data: tareasData, error: tareasError } = await supabase
        .from("tareas")
        .select("*")
        .order("created_at", { ascending: false });

      if (tareasError) throw tareasError;

      const { data: entregasData, error: entregasError } = await supabase
        .from("entregas")
        .select("*")
        .eq("alumno_id", idAlumno)
        .order("fecha_entrega", { ascending: true });

      if (entregasError) throw entregasError;

      // Los comentarios y las notas se cargan desde la misma tabla.
      const { data: correccionesData, error: correccionesError } =
        await supabase
          .from("correcciones_tareas")
          .select("*")
          .eq("alumno_id", idAlumno);

      if (correccionesError) throw correccionesError;

      const tareasCargadas = (tareasData || []) as Tarea[];
      const correccionesCargadas =
        (correccionesData || []) as Correccion[];

      const mapaComentarios: Record<number, string> = {};
      const mapaCorrecciones: Record<number, Correccion> = {};

      correccionesCargadas.forEach((correccion) => {
        mapaComentarios[correccion.tarea_id] =
          correccion.comentario_alumno || "";

        mapaCorrecciones[correccion.tarea_id] = correccion;
      });

      setTareas(tareasCargadas);
      setEntregas((entregasData || []) as Entrega[]);
      setComentarios(mapaComentarios);
      setComentariosGuardados(mapaComentarios);
      setCorrecciones(mapaCorrecciones);
    } catch (error) {
      console.error("Error al cargar tareas:", error);

      setErrorCarga(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar las tareas."
      );

      setTareas([]);
      setEntregas([]);
    } finally {
      setCargando(false);
    }
  };

  // =========================================
  // FECHAS
  // =========================================

  const mostrarFecha = (fecha: string) => {
    if (!fecha) return "Sin fecha";

    const partes = fecha.split("-");

    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
  };

  const mostrarFechaEntrega = (fecha: string) => {
    if (!fecha) return "";

    return new Date(fecha).toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const estadoTarea = (fecha: string) => {
    if (!fecha) return "Pendiente";

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const partes = fecha.split("-").map(Number);

    const vencimiento = new Date(
      partes[0],
      partes[1] - 1,
      partes[2]
    );

    vencimiento.setHours(0, 0, 0, 0);

    if (vencimiento.getTime() < hoy.getTime()) {
      return "Vencida";
    }

    const diasRestantes = Math.round(
      (vencimiento.getTime() - hoy.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (diasRestantes <= 2) {
      return "Próxima a vencer";
    }

    return "Pendiente";
  };

  // =========================================
  // OBTENER ENTREGAS DE UNA TAREA
  // =========================================

  const obtenerEntregas = (tareaId: number) => {
    return entregas.filter((entrega) => entrega.tarea_id === tareaId);
  };

  // =========================================
  // SABER SI LA TAREA YA FUE CORREGIDA
  // =========================================

  const tareaCorregida = (tareaId: number) => {
    const correccion = correcciones[tareaId];

    return Boolean(
      correccion &&
        (correccion.nota !== null ||
          correccion.comentario_profesor?.trim())
    );
  };

  // =========================================
  // ESCRIBIR COMENTARIO
  // =========================================

  const cambiarComentario = (tareaId: number, valor: string) => {
    setComentarios((anterior) => ({
      ...anterior,
      [tareaId]: valor,
    }));
  };

  // =========================================
  // GUARDAR COMENTARIO PARA LA PROFESORA
  // =========================================

  const guardarComentario = async (tarea: Tarea) => {
    const comentario = (comentarios[tarea.id] || "").trim();

    if (!comentario) {
      alert("Escribí un comentario antes de enviarlo.");
      return;
    }

    if (!usuarioId) {
      alert("No se pudo identificar al alumno.");
      return;
    }

    if (tareaCorregida(tarea.id)) {
      alert("Esta tarea ya fue corregida. No podés modificar el comentario.");
      return;
    }

    setGuardandoComentarioId(tarea.id);

    try {
      const { error } = await supabase
        .from("correcciones_tareas")
        .upsert(
          {
            tarea_id: tarea.id,
            alumno_id: usuarioId,
            comentario_alumno: comentario,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "tarea_id,alumno_id",
          }
        );

      if (error) throw error;

      setComentariosGuardados((anterior) => ({
        ...anterior,
        [tarea.id]: comentario,
      }));

      await cargarTareas();

      alert("¡Tu comentario se envió correctamente a la profesora!");
    } catch (error) {
      console.error("Error al guardar comentario:", error);

      alert(
        error instanceof Error
          ? `No se pudo enviar el comentario: ${error.message}`
          : "No se pudo enviar el comentario."
      );
    } finally {
      setGuardandoComentarioId(null);
    }
  };

  // =========================================
  // SELECCIONAR ARCHIVOS
  // =========================================

  const seleccionarArchivos = (
    tareaId: number,
    archivosNuevos: FileList | null
  ) => {
    if (!archivosNuevos || archivosNuevos.length === 0) return;

    if (tareaCorregida(tareaId)) {
      alert("Esta tarea ya fue corregida y no admite nuevos archivos.");
      return;
    }

    const maximoMB = 20;
    const seleccionados = Array.from(archivosNuevos);
    const archivosValidos: File[] = [];
    const actuales = archivos[tareaId] || [];

    for (const archivo of seleccionados) {
      if (archivo.size > maximoMB * 1024 * 1024) {
        alert(`El archivo "${archivo.name}" supera los ${maximoMB} MB.`);
        continue;
      }

      const yaExiste = [...actuales, ...archivosValidos].some(
        (existente) =>
          existente.name === archivo.name &&
          existente.size === archivo.size &&
          existente.lastModified === archivo.lastModified
      );

      if (yaExiste) {
        alert(`El archivo "${archivo.name}" ya está seleccionado.`);
        continue;
      }

      archivosValidos.push(archivo);
    }

    if (archivosValidos.length > 0) {
      setArchivos((anterior) => ({
        ...anterior,
        [tareaId]: [...(anterior[tareaId] || []), ...archivosValidos],
      }));
    }
  };

  // =========================================
  // QUITAR ARCHIVO SELECCIONADO
  // =========================================

  const quitarArchivoSeleccionado = (
    tareaId: number,
    indice: number
  ) => {
    setArchivos((anterior) => ({
      ...anterior,
      [tareaId]: (anterior[tareaId] || []).filter(
        (_, i) => i !== indice
      ),
    }));
  };

  // =========================================
  // ENVIAR ARCHIVOS
  // =========================================

  const enviarEntrega = async (tarea: Tarea) => {
    const archivosNuevos = archivos[tarea.id] || [];

    if (archivosNuevos.length === 0) {
      alert("Primero seleccioná uno o más archivos.");
      return;
    }

    if (!usuarioId) {
      alert("No se pudo identificar al alumno. Volvé a iniciar sesión.");
      return;
    }

    if (tareaCorregida(tarea.id)) {
      alert("Esta tarea ya fue corregida y no admite nuevos archivos.");
      return;
    }

    setEnviandoId(tarea.id);

    const rutasSubidas: string[] = [];

    try {
      const registrosEntrega: Omit<Entrega, "id">[] = [];

      // Subir cada archivo.
      for (const archivo of archivosNuevos) {
        const extension = archivo.name.includes(".")
          ? archivo.name.split(".").pop()?.toLowerCase() || "archivo"
          : "archivo";

        const nombreArchivo = `${Date.now()}_${crypto.randomUUID()}.${extension}`;

        const nuevoPath = `${usuarioId}/${tarea.id}/${nombreArchivo}`;

        const { error: subidaError } = await supabase.storage
          .from("entregas")
          .upload(nuevoPath, archivo, {
            cacheControl: "3600",
            upsert: false,
          });

        if (subidaError) throw subidaError;

        rutasSubidas.push(nuevoPath);

        registrosEntrega.push({
          tarea_id: tarea.id,
          alumno_id: usuarioId,
          archivo_nombre: archivo.name,
          archivo_path: nuevoPath,
          fecha_entrega: new Date().toISOString(),
          estado: "Pendiente",
        });
      }

      // Guardar los registros de los archivos.
      const { error: guardadoError } = await supabase
        .from("entregas")
        .insert(registrosEntrega);

      if (guardadoError) throw guardadoError;

      // Si escribió un comentario, también se guarda en correcciones_tareas.
      const comentario = (comentarios[tarea.id] || "").trim();

      if (comentario) {
        const { error: comentarioError } = await supabase
          .from("correcciones_tareas")
          .upsert(
            {
              tarea_id: tarea.id,
              alumno_id: usuarioId,
              comentario_alumno: comentario,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: "tarea_id,alumno_id",
            }
          );

        if (comentarioError) {
          console.error("No se pudo guardar el comentario:", comentarioError);

          alert(
            "Los archivos se enviaron, pero no se pudo guardar el comentario. Podés volver a intentarlo desde el apartado de comentarios."
          );
        } else {
          setComentariosGuardados((anterior) => ({
            ...anterior,
            [tarea.id]: comentario,
          }));
        }
      }

      setArchivos((anterior) => ({
        ...anterior,
        [tarea.id]: [],
      }));

      await cargarTareas();

      alert(
        archivosNuevos.length === 1
          ? "¡Tu archivo se envió correctamente!"
          : `¡Se enviaron correctamente los ${archivosNuevos.length} archivos!`
      );
    } catch (error) {
      console.error("Error al enviar entrega:", error);

      if (rutasSubidas.length > 0) {
        await supabase.storage.from("entregas").remove(rutasSubidas);
      }

      alert(
        error instanceof Error
          ? `No se pudieron enviar los archivos: ${error.message}`
          : "No se pudieron enviar los archivos. Revisá tu conexión y los permisos de Supabase."
      );
    } finally {
      setEnviandoId(null);
    }
  };

  // =========================================
  // ELIMINAR ARCHIVO ENVIADO
  // =========================================

  const eliminarEntrega = async (entrega: Entrega) => {
    if (tareaCorregida(entrega.tarea_id)) {
      alert("No podés eliminar archivos de una tarea que ya fue corregida.");
      return;
    }

    const confirmar = window.confirm(
      `¿Querés eliminar el archivo "${entrega.archivo_nombre}"?`
    );

    if (!confirmar) return;

    if (!usuarioId) {
      alert("No se pudo identificar al alumno.");
      return;
    }

    setEliminandoId(entrega.id);

    try {
      const { error: errorBD } = await supabase
        .from("entregas")
        .delete()
        .eq("id", entrega.id)
        .eq("alumno_id", usuarioId);

      if (errorBD) throw errorBD;

      const { error: errorArchivo } = await supabase.storage
        .from("entregas")
        .remove([entrega.archivo_path]);

      setEntregas((anteriores) =>
        anteriores.filter((item) => item.id !== entrega.id)
      );

      if (errorArchivo) {
        console.error("Error al eliminar archivo:", errorArchivo);
        alert(
          "Se eliminó el registro de la entrega, pero no se pudo borrar el archivo almacenado."
        );
      } else {
        alert("El archivo se eliminó correctamente.");
      }
    } catch (error) {
      console.error("Error al eliminar entrega:", error);

      alert(
        error instanceof Error
          ? `No se pudo eliminar el archivo: ${error.message}`
          : "Ocurrió un error al eliminar el archivo."
      );
    } finally {
      setEliminandoId(null);
    }
  };

  // =========================================
  // CONTADORES
  // =========================================

  const pendientes = tareas.filter(
    (tarea) =>
      obtenerEntregas(tarea.id).length === 0 &&
      estadoTarea(tarea.fecha) !== "Vencida"
  ).length;

  const vencidas = tareas.filter(
    (tarea) =>
      obtenerEntregas(tarea.id).length === 0 &&
      estadoTarea(tarea.fecha) === "Vencida"
  ).length;

  const entregadas = tareas.filter(
    (tarea) => obtenerEntregas(tarea.id).length > 0
  ).length;

  const totalArchivos = entregas.length;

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

        <div className="titulo-sistema">TAREAS</div>

        <button
          className="volver-button"
          onClick={() => navigate("/alumno")}
        >
          Volver
        </button>
      </header>

      <nav className="navbar">
        <button onClick={() => navigate("/alumno")}>Inicio</button>
        <button onClick={() => navigate("/alumno/examenes")}>Exámenes</button>
        <button onClick={() => navigate("/alumno/avisos")}>Avisos</button>
        <button onClick={() => navigate("/alumno/paicor")}>Paicor</button>
        <button onClick={() => navigate("/alumno/perfil")}>Perfil</button>
        <button onClick={() => navigate("/alumno/calendario")}>Horario</button>
      </nav>

      <main className="tareas-contenido">
        <section className="tareas-titulo">
          <div className="tareas-titulo-texto">
            <span>ESPACIO DEL ALUMNO</span>
            <h2>Mis tareas</h2>
            <p>
              Consultá las actividades asignadas y enviá tus trabajos
              directamente desde esta sección.
            </p>
          </div>

          <div className="tareas-titulo-icon">
            <FileText />
          </div>
        </section>

        <section className="tareas-resumen">
          <div className="resumen-item">
            <div className="resumen-icon azul">
              <FileText />
            </div>
            <div>
              <strong>{pendientes}</strong>
              <span>Tareas pendientes</span>
            </div>
          </div>

          <div className="resumen-item">
            <div className="resumen-icon rojo">
              <AlertCircle />
            </div>
            <div>
              <strong>{vencidas}</strong>
              <span>Tareas vencidas sin entregar</span>
            </div>
          </div>

          <div className="resumen-item">
            <div className="resumen-icon oscuro">
              <CheckCircle2 />
            </div>
            <div>
              <strong>{entregadas}</strong>
              <span>Tareas entregadas</span>
            </div>
          </div>
        </section>

        <section className="lista-tareas">
          <div className="lista-tareas-header">
            <div>
              <h2>Actividades</h2>
              <p>
                Tareas publicadas por tus profesores · {totalArchivos} archivos
                enviados
              </p>
            </div>

            <button
              type="button"
              onClick={() => void cargarTareas()}
              disabled={cargando}
            >
              {cargando ? "Actualizando..." : "Actualizar"}
            </button>
          </div>

          {cargando ? (
            <p>Cargando tareas...</p>
          ) : errorCarga ? (
            <div className="sin-tareas">
              <AlertCircle />
              <p>{errorCarga}</p>
              <button onClick={() => void cargarTareas()}>
                Intentar nuevamente
              </button>
            </div>
          ) : tareas.length === 0 ? (
            <div className="sin-tareas">
              <FileText />
              <h3>No hay tareas publicadas</h3>
              <p>
                Cuando tus profesores publiquen una tarea, aparecerá acá.
              </p>
            </div>
          ) : (
            tareas.map((tarea) => {
              const estado = estadoTarea(tarea.fecha);
              const entregasTarea = obtenerEntregas(tarea.id);
              const archivosSeleccionados = archivos[tarea.id] || [];
              const enviando = enviandoId === tarea.id;
              const guardandoComentario =
                guardandoComentarioId === tarea.id;
              const corregida = tareaCorregida(tarea.id);
              const correccion = correcciones[tarea.id];

              const comentarioActual = comentarios[tarea.id] || "";
              const comentarioGuardado =
                comentariosGuardados[tarea.id] || "";

              const comentarioModificado =
                comentarioActual.trim() !== comentarioGuardado.trim();

              return (
                <article className="tarea-card" key={tarea.id}>
                  <div className="tarea-icon">
                    <FileText />
                  </div>

                  <div className="tarea-info">
                    <span className="tarea-materia">
                      {tarea.materia.toUpperCase()}
                    </span>

                    <h3>{tarea.titulo}</h3>
                    <p>{tarea.descripcion}</p>

                    <div className="tarea-fecha">
                      <CalendarDays />
                      <span>Entrega: {mostrarFecha(tarea.fecha)}</span>
                    </div>

                    <p>Curso: {tarea.curso}</p>

                    {/* ARCHIVOS ENVIADOS */}

                    {entregasTarea.length > 0 ? (
                      <div className="entrega-alumno-info">
                        <div className="entrega-alumno-cabecera">
                          <span className="entrega-icono-ok">
                            <CheckCircle2 size={19} />
                          </span>

                          <div>
                            <strong>Archivos enviados</strong>
                            <small>
                              {entregasTarea.length}{" "}
                              {entregasTarea.length === 1
                                ? "archivo adjuntado"
                                : "archivos adjuntados"}
                            </small>
                          </div>

                          <span className="entrega-etiqueta">
                            Entregada
                          </span>
                        </div>

                        <div className="lista-archivos-enviados">
                          {entregasTarea.map((entrega) => (
                            <div
                              className="archivo-entregado"
                              key={entrega.id}
                            >
                              <div className="archivo-entregado-icono">
                                <FileText size={21} />
                              </div>

                              <div className="archivo-entregado-datos">
                                <strong>{entrega.archivo_nombre}</strong>
                                <small>
                                  Enviado el{" "}
                                  {mostrarFechaEntrega(entrega.fecha_entrega)}
                                </small>
                              </div>

                              {!corregida && (
                                <button
                                  type="button"
                                  className="btn-eliminar-archivo"
                                  onClick={() => void eliminarEntrega(entrega)}
                                  disabled={
                                    eliminandoId === entrega.id || enviando
                                  }
                                  title="Eliminar archivo"
                                >
                                  {eliminandoId === entrega.id ? (
                                    <RefreshCw size={16} />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="estado-sin-entrega">
                        <Clock size={16} />
                        Todavía no enviaste archivos para esta tarea.
                      </div>
                    )}

                    {/* COMENTARIO DEL ALUMNO */}

                    <div className="comentario-alumno-panel">
                      <div className="comentario-panel-titulo">
                        <div className="comentario-panel-icono">
                          <MessageSquare size={21} />
                        </div>

                        <div>
                          <h4>Mensaje para la profesora</h4>
                          <p>
                            Podés escribir aclaraciones o consultas sobre tu
                            entrega.
                          </p>
                        </div>
                      </div>

                      <textarea
                        className="comentario-alumno-textarea"
                        value={comentarioActual}
                        onChange={(e) =>
                          cambiarComentario(tarea.id, e.target.value)
                        }
                        placeholder="Escribí acá tu comentario para la profesora..."
                        rows={3}
                        maxLength={2000}
                        disabled={corregida || guardandoComentario}
                      />

                      <div className="comentario-alumno-acciones">
                        <small>
                          {comentarioActual.length}/2000 caracteres
                        </small>

                        {!corregida && (
                          <button
                            type="button"
                            className="btn-enviar-comentario"
                            onClick={() => void guardarComentario(tarea)}
                            disabled={
                              !comentarioActual.trim() ||
                              !comentarioModificado ||
                              guardandoComentario
                            }
                          >
                            {guardandoComentario ? (
                              <>
                                <RefreshCw size={16} className="icono-cargando" />
                                Guardando...
                              </>
                            ) : (
                              <>
                                <Send size={16} />
                                {comentarioGuardado
                                  ? "Actualizar comentario"
                                  : "Enviar comentario"}
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {comentarioGuardado && (
                        <div className="comentario-enviado-aviso">
                          <CheckCircle2 size={16} />
                          Tu comentario fue enviado a la profesora.
                        </div>
                      )}

                      {corregida && (
                        <div className="comentario-bloqueado-aviso">
                          <Lock size={16} />
                          La tarea ya fue corregida. El comentario no se puede
                          modificar.
                        </div>
                      )}
                    </div>

                    {/* CORRECCIÓN DE LA PROFESORA */}

                    {correccion && (
                      <div className="correccion-alumno-panel">
                        <div className="correccion-alumno-titulo">
                          <div className="correccion-alumno-icono">
                            <Star size={21} />
                          </div>

                          <div>
                            <h4>Devolución de la profesora</h4>
                            <p>Resultado de tu trabajo</p>
                          </div>
                        </div>

                        {correccion.nota !== null && (
                          <div className="nota-alumno">
                            <span>Tu calificación</span>
                            <strong>
                              {Number(correccion.nota).toLocaleString("es-AR", {
                                maximumFractionDigits: 1,
                              })}
                              <small>/10</small>
                            </strong>
                          </div>
                        )}

                        {correccion.comentario_profesor?.trim() && (
                          <div className="devolucion-profesora">
                            <span>Comentario de la profesora</span>
                            <p>{correccion.comentario_profesor}</p>
                          </div>
                        )}

                        <small className="fecha-correccion">
                          Corregida el{" "}
                          {mostrarFechaEntrega(correccion.updated_at)}
                        </small>
                      </div>
                    )}

                    {/* ADJUNTAR ARCHIVOS */}

                    {!corregida && (
                      <div className="subir-entrega-alumno">
                        <div className="entrega-panel-titulo">
                          <div className="entrega-panel-icono">
                            <UploadCloud size={22} />
                          </div>

                          <div>
                            <h4>Adjuntar archivos</h4>
                            <p>
                              Podés seleccionar uno o varios archivos.
                            </p>
                          </div>
                        </div>

                        <label
                          htmlFor={`archivo-${tarea.id}`}
                          className="entrega-selector"
                        >
                          <Paperclip size={19} />
                          <span>Seleccionar archivos</span>
                        </label>

                        <input
                          id={`archivo-${tarea.id}`}
                          className="input-archivo-entrega"
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.png,.jpg,.jpeg,.txt,.tsx,.ts,.js,.html,.css"
                          onChange={(e) => {
                            seleccionarArchivos(tarea.id, e.target.files);
                            e.target.value = "";
                          }}
                          disabled={enviando}
                        />

                        {archivosSeleccionados.length > 0 && (
                          <div className="archivos-seleccionados-panel">
                            <div className="archivos-seleccionados-titulo">
                              <Files size={17} />
                              <strong>
                                {archivosSeleccionados.length}{" "}
                                {archivosSeleccionados.length === 1
                                  ? "archivo seleccionado"
                                  : "archivos seleccionados"}
                              </strong>
                            </div>

                            {archivosSeleccionados.map((archivo, indice) => (
                              <div
                                className="archivo-seleccionado"
                                key={`${archivo.name}-${archivo.lastModified}-${indice}`}
                              >
                                <FileText size={18} />

                                <div className="archivo-seleccionado-datos">
                                  <strong>{archivo.name}</strong>
                                  <small>
                                    {(archivo.size / (1024 * 1024)).toFixed(2)} MB
                                  </small>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    quitarArchivoSeleccionado(tarea.id, indice)
                                  }
                                  title="Quitar archivo"
                                  disabled={enviando}
                                >
                                  <X size={17} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          className="btn-subir-entrega"
                          onClick={() => void enviarEntrega(tarea)}
                          disabled={
                            archivosSeleccionados.length === 0 || enviando
                          }
                        >
                          {enviando ? (
                            <>
                              <RefreshCw
                                size={17}
                                className="icono-cargando"
                              />
                              Enviando archivos...
                            </>
                          ) : (
                            <>
                              <UploadCloud size={18} />
                              Enviar{" "}
                              {archivosSeleccionados.length > 0
                                ? `${archivosSeleccionados.length} archivos`
                                : "entrega"}
                            </>
                          )}
                        </button>

                        <small className="entrega-ayuda">
                          Máximo 20 MB por archivo. Podés agregar más archivos
                          en cualquier momento.
                        </small>
                      </div>
                    )}
                  </div>

                  <div
                    className={`tarea-estado ${
                      corregida
                        ? "entregada"
                        : entregasTarea.length > 0
                          ? "entregada"
                          : estado === "Vencida"
                            ? "vencida"
                            : "pendiente"
                    }`}
                  >
                    {corregida ? (
                      <>
                        <CheckCircle2 />
                        Corregida
                      </>
                    ) : entregasTarea.length > 0 ? (
                      <>
                        <CheckCircle2 />
                        Entregada
                      </>
                    ) : estado === "Vencida" ? (
                      <>
                        <AlertCircle />
                        Vencida
                      </>
                    ) : estado === "Próxima a vencer" ? (
                      <>
                        <Clock />
                        Próxima a vencer
                      </>
                    ) : (
                      <>
                        <Clock />
                        Pendiente
                      </>
                    )}
                  </div>
                </article>
              );
            })
          )}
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

export default Tareas;
