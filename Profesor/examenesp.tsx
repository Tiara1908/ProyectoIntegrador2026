
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  X,
  BookOpen,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "../global.css";

interface Examen {
  id: number;
  materia: string;
  curso: string;
  tema: string;
  fecha: string;
  horario: string;
}

const ExamenesProfesor: React.FC = () => {
  const navigate = useNavigate();

  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [examenes, setExamenes] = useState<Examen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [materiaProfesor, setMateriaProfesor] = useState("");

  const [nuevoExamen, setNuevoExamen] = useState({
    materia: "",
    curso: "",
    tema: "",
    fecha: "",
    horario: "",
  });

  const [editandoId, setEditandoId] = useState<number | null>(null);

  useEffect(() => {
    cargarExamenes();
  }, []);

  // =========================================
  // CARGAR EXÁMENES Y MATERIA DEL PROFESOR
  // =========================================

  const cargarExamenes = async () => {
    setCargando(true);

    try {
      // Identificar al usuario
      const { data: usuarioData, error: usuarioError } =
        await supabase.auth.getUser();

      if (usuarioError || !usuarioData.user) {
        throw new Error("No se pudo identificar al profesor.");
      }

      // Obtener el perfil del profesor
      const { data: perfil, error: perfilError } = await supabase
        .from("perfiles")
        .select("rol, materia")
        .eq("id", usuarioData.user.id)
        .single();

      if (perfilError) throw perfilError;

      if (perfil.rol !== "profesor" || !perfil.materia) {
        throw new Error(
          "El perfil no tiene una materia asignada."
        );
      }

      // Guardar la materia del profesor
      setMateriaProfesor(perfil.materia);

      // Cargar solamente los exámenes de su materia
      const { data, error } = await supabase
        .from("examenes")
        .select("*")
        .eq("materia", perfil.materia)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setExamenes(
        (data || []).map((examen) => ({
          ...examen,
          fecha: convertirFecha(String(examen.fecha)),
        }))
      );

    } catch (error) {
      console.error("Error al cargar exámenes:", error);

      alert(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los exámenes."
      );

      setExamenes([]);

    } finally {
      setCargando(false);
    }
  };

  // =========================================
  // CAMBIAR DATOS
  // =========================================

  const manejarCambio = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    setNuevoExamen({
      ...nuevoExamen,
      [e.target.name]: e.target.value,
    });
  };

  // =========================================
  // GUARDAR EXAMEN
  // =========================================

  const guardarExamen = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!materiaProfesor) {
      alert("No tenés una materia asignada en tu perfil.");
      return;
    }

    if (
      !nuevoExamen.curso ||
      !nuevoExamen.tema.trim() ||
      !nuevoExamen.fecha ||
      !nuevoExamen.horario
    ) {
      alert("Completá todos los campos.");
      return;
    }

    setGuardando(true);

    try {
      const datosExamen = {
        materia: materiaProfesor,
        curso: nuevoExamen.curso,
        tema: nuevoExamen.tema.trim(),
        fecha: nuevoExamen.fecha,
        horario: nuevoExamen.horario,
      };

      if (editandoId !== null) {
        const { error } = await supabase
          .from("examenes")
          .update(datosExamen)
          .eq("id", editandoId)
          .eq("materia", materiaProfesor);

        if (error) throw error;

        alert("Examen actualizado correctamente.");

      } else {
        const { error } = await supabase
          .from("examenes")
          .insert([datosExamen]);

        if (error) throw error;

        alert("Examen publicado correctamente.");
      }

      limpiarFormulario();
      await cargarExamenes();

    } catch (error) {
      console.error("ERROR AL GUARDAR EXAMEN:", error);

      alert(
        error instanceof Error
          ? "Error al guardar el examen: " + error.message
          : "No se pudo guardar el examen."
      );

    } finally {
      setGuardando(false);
    }
  };

  // =========================================
  // ELIMINAR
  // =========================================

  const eliminarExamen = async (id: number) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que querés eliminar este examen?"
    );

    if (!confirmar) return;

    const { error } = await supabase
      .from("examenes")
      .delete()
      .eq("id", id)
      .eq("materia", materiaProfesor);

    if (error) {
      console.error("Error al eliminar examen:", error.message);
      alert("No se pudo eliminar el examen.");
      return;
    }

    alert("Examen eliminado correctamente.");
    await cargarExamenes();
  };

  // =========================================
  // EDITAR
  // =========================================

  const editarExamen = (examen: Examen) => {
    setNuevoExamen({
      materia: materiaProfesor,
      curso: examen.curso,
      tema: examen.tema,
      fecha: convertirFechaInput(examen.fecha),
      horario: examen.horario,
    });

    setEditandoId(examen.id);
    setMostrarFormulario(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================
  // LIMPIAR
  // =========================================

  const limpiarFormulario = () => {
    setNuevoExamen({
      materia: materiaProfesor,
      curso: "",
      tema: "",
      fecha: "",
      horario: "",
    });

    setMostrarFormulario(false);
    setEditandoId(null);
  };

  // =========================================
  // FECHAS
  // =========================================

  const convertirFecha = (fecha: string) => {
    if (!fecha) return "";

    const partes = fecha.split("-");

    if (partes.length !== 3) {
      return fecha;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  const convertirFechaInput = (fecha: string) => {
    if (!fecha) return "";

    const partes = fecha.split("/");

    if (partes.length !== 3) {
      return fecha;
    }

    return `${partes[2]}-${partes[1]}-${partes[0]}`;
  };

  // =========================================
  // OBTENER MES
  // =========================================

  const obtenerMes = (fecha: string) => {
    const partes = fecha.split("/");

    if (partes.length !== 3) {
      return "";
    }

    const meses = [
      "ENE",
      "FEB",
      "MAR",
      "ABR",
      "MAY",
      "JUN",
      "JUL",
      "AGO",
      "SEP",
      "OCT",
      "NOV",
      "DIC",
    ];

    const numeroMes = Number(partes[1]);

    return meses[numeroMes - 1] || "";
  };

  return (
    <div className="pagina">

      {/* =========================================
          HEADER
      ========================================= */}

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
          PANEL DEL PROFESOR
        </div>

        <button
          className="volver-button"
          onClick={() => navigate("/profesor")}
        >
          Volver
        </button>

      </header>

      {/* =========================================
          NAVBAR
      ========================================= */}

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

      {/* =========================================
          CONTENIDO
      ========================================= */}

      <main className="profesor-examenes-contenido">

        {/* =====================================
            ENCABEZADO
        ===================================== */}

        <section className="examenes-encabezado">

          <div className="examenes-titulo">

            <div className="examenes-icono-principal">
              <CalendarDays />
            </div>

            <div>

              <span>
                ESPACIO DOCENTE
              </span>

              <h2>
                Exámenes
              </h2>

              <p>
                Administrá las fechas de evaluación
                de tus alumnos.
              </p>

            </div>

          </div>

          <button
            className="nuevo-examen-btn"
            onClick={() => {
              setNuevoExamen({
                materia: materiaProfesor,
                curso: "",
                tema: "",
                fecha: "",
                horario: "",
              });

              setMostrarFormulario(true);
              setEditandoId(null);
            }}
            disabled={!materiaProfesor || cargando}
          >
            <Plus />
            NUEVO EXAMEN
          </button>

        </section>

        {/* =====================================
            FORMULARIO
        ===================================== */}

        {mostrarFormulario && (

          <section className="examen-formulario">

            <div className="formulario-titulo">

              <div>

                <span>
                  {editandoId !== null
                    ? "MODIFICAR EXAMEN"
                    : "NUEVO EXAMEN"}
                </span>

                <h2>
                  {editandoId !== null
                    ? "Editar examen"
                    : "Agregar fecha de examen"}
                </h2>

              </div>

              <button
                type="button"
                className="cerrar-formulario"
                onClick={limpiarFormulario}
              >
                <X />
              </button>

            </div>

            <form onSubmit={guardarExamen}>

              <div className="formulario-grid">

                {/* MATERIA */}

                <div className="campo">

                  <label>
                    Materia asignada
                  </label>

                  <input
                    type="text"
                    value={materiaProfesor}
                    readOnly
                  />

                </div>

                {/* CURSO */}

                <div className="campo">

                  <label>
                    Curso
                  </label>

                  <select
                    name="curso"
                    value={nuevoExamen.curso}
                    onChange={manejarCambio}
                    required
                  >

                    <option value="">
                      Seleccionar curso
                    </option>

                    <option value="1° Año">
                      1° Año
                    </option>

                    <option value="2° Año">
                      2° Año
                    </option>

                    <option value="3° Año">
                      3° Año
                    </option>

                    <option value="4° Año">
                      4° Año
                    </option>

                    <option value="5° Año">
                      5° Año
                    </option>

                    <option value="6° Año">
                      6° Año
                    </option>

                  </select>

                </div>

                {/* TEMA */}

                <div className="campo campo-completo">

                  <label>
                    Tema del examen
                  </label>

                  <input
                    type="text"
                    name="tema"
                    value={nuevoExamen.tema}
                    onChange={manejarCambio}
                    placeholder="Ej: Funciones y ecuaciones"
                    required
                  />

                </div>

                {/* FECHA */}

                <div className="campo">

                  <label>
                    Fecha
                  </label>

                  <div className="input-fecha">

                    <CalendarDays />

                    <input
                      type="date"
                      name="fecha"
                      value={nuevoExamen.fecha}
                      onChange={manejarCambio}
                      required
                    />

                  </div>

                </div>

                {/* HORARIO */}

                <div className="campo">

                  <label>
                    Horario
                  </label>

                  <input
                    type="time"
                    name="horario"
                    value={nuevoExamen.horario}
                    onChange={manejarCambio}
                    required
                  />

                </div>

              </div>

              {/* BOTONES */}

              <div className="formulario-botones">

                <button
                  type="button"
                  className="cancelar-btn"
                  onClick={limpiarFormulario}
                >
                  CANCELAR
                </button>

                <button
                  type="submit"
                  className="publicar-btn"
                  disabled={guardando}
                >
                  {guardando
                    ? "GUARDANDO..."
                    : editandoId !== null
                      ? "GUARDAR CAMBIOS"
                      : "PUBLICAR EXAMEN"}
                </button>

              </div>

            </form>

          </section>

        )}

        {/* =====================================
            EXÁMENES PUBLICADOS
        ===================================== */}

        <section className="examenes-publicados">

          <div className="examenes-publicados-titulo">

            <div>

              <h2>
                Próximos exámenes
              </h2>

              <p>
                {examenes.length}{" "}
                {examenes.length === 1
                  ? "examen registrado"
                  : "exámenes registrados"}
              </p>

            </div>

          </div>

          {cargando ? (

            <div className="sin-examenes">
              <CalendarDays />
              <h3>Cargando exámenes...</h3>
            </div>

          ) : examenes.length === 0 ? (

            <div className="sin-examenes">

              <CalendarDays />

              <h3>
                No hay exámenes registrados
              </h3>

              <p>
                Agregá una nueva fecha de examen
                para comenzar.
              </p>

              <button
                onClick={() => {
                  setNuevoExamen({
                    materia: materiaProfesor,
                    curso: "",
                    tema: "",
                    fecha: "",
                    horario: "",
                  });

                  setMostrarFormulario(true);
                }}
                disabled={!materiaProfesor}
              >
                <Plus />
                NUEVO EXAMEN
              </button>

            </div>

          ) : (

            <div className="lista-examenes">

              {examenes.map((examen) => (

                <article
                  className="examen-card"
                  key={examen.id}
                >

                  <div className="examen-fecha">

                    <span>
                      {examen.fecha.split("/")[0]}
                    </span>

                    <small>
                      {obtenerMes(examen.fecha)}
                    </small>

                  </div>

                  <div className="examen-card-contenido">

                    <span className="examen-materia">
                      {examen.materia}
                    </span>

                    <h3>
                      {examen.tema}
                    </h3>

                    <div className="examen-info">

                      <span>
                        <BookOpen />
                        {examen.curso}
                      </span>

                      <span>
                        <CalendarDays />
                        {examen.fecha}
                      </span>

                      <span>
                        🕐 {examen.horario}
                      </span>

                    </div>

                  </div>

                  <div className="examen-acciones">

                    <button
                      className="editar-tarea"
                      onClick={() => editarExamen(examen)}
                      title="Editar examen"
                    >
                      <Pencil />
                    </button>

                    <button
                      className="eliminar-tarea"
                      onClick={() => eliminarExamen(examen.id)}
                      title="Eliminar examen"
                    >
                      <Trash2 />
                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </main>

      {/* =========================================
          FOOTER
      ========================================= */}

      <footer className="footer">

        <div className="copyright">
          © 2026 PROA Despeñaderos · Todos los derechos reservados
        </div>

      </footer>

    </div>
  );
};

export default ExamenesProfesor;
