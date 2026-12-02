
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ArrowLeft,
  LoaderCircle,
  Image as ImageIcon,
  Clock,
} from "lucide-react";

import "../global.css";
import { supabase } from "../lib/supabase";

type Horario = {
  curso: string;
  imagen_url: string;
  storage_path: string;
  actualizado_en?: string;
};

const CalendarioAlumno: React.FC = () => {
  const navigate = useNavigate();

  const [curso, setCurso] = useState("");
  const [horario, setHorario] = useState<Horario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cargarHorario();
  }, []);

  async function cargarHorario() {
    setCargando(true);
    setError("");

    try {
      // 1. Obtener el usuario que inició sesión
      const { data: sesion, error: errorSesion } =
        await supabase.auth.getUser();

      if (errorSesion || !sesion.user) {
        throw new Error("No se encontró una sesión activa. Iniciá sesión nuevamente.");
      }

      // 2. Obtener el curso del alumno
      const { data: perfil, error: errorPerfil } =
        await supabase
          .from("perfiles")
          .select("curso")
          .eq("id", sesion.user.id)
          .eq("rol", "alumno")
          .maybeSingle();

      if (errorPerfil) throw errorPerfil;

      if (!perfil || !perfil.curso) {
        throw new Error("No encontramos un curso asociado a tu perfil.");
      }
const cursoOriginal = perfil.curso.trim();

const numeroCurso = cursoOriginal.match(/[1-6]/)?.[0];

const cursoAlumno = numeroCurso
  ? `${numeroCurso}° Año`
  : cursoOriginal;

setCurso(cursoAlumno);

      // 3. Buscar el horario correspondiente a su curso
      const { data: datosHorario, error: errorHorario } =
        await supabase
          .from("horarios_cursos")
          .select("curso, imagen_url, storage_path, actualizado_en")
          .eq("curso", cursoAlumno)
          .maybeSingle();

      if (errorHorario) throw errorHorario;

      if (!datosHorario) {
        setHorario(null);
      } else {
        setHorario(datosHorario as Horario);
      }

    } catch (err) {
      console.error("Error al cargar calendario:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el horario."
      );

    } finally {
      setCargando(false);
    }
  }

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
            <span>DESPEÑADEROS</span>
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

      {/* NAVBAR */}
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

        <button onClick={() => navigate("/alumno/perfil")}>
          Perfil
        </button>

      </nav>

      {/* CONTENIDO */}
      <main className="cal-alumno-contenido">

        <section className="cal-alumno-encabezado">

          <div>
            <span className="cal-alumno-etiqueta">
              ESPACIO DEL ALUMNO
            </span>

            <h2>Mi horario escolar</h2>

            <p>
              Consultá los horarios de clases correspondientes
              a tu curso.
            </p>
          </div>

          <div className="cal-alumno-icono">
            <CalendarDays size={34} />
          </div>

        </section>

        <section className="cal-alumno-panel">

          <div className="cal-alumno-panel-titulo">

            <div>
              <h3>Horario de clases</h3>

              <p>
                {curso
                  ? `Curso: ${curso}`
                  : "Consultando tu curso..."}
              </p>
            </div>

            <Clock size={25} />

          </div>

          {cargando ? (

            <div className="cal-alumno-estado">
              <LoaderCircle
                size={28}
                className="cal-admin-girando"
              />

              <span>Cargando tu horario...</span>
            </div>

          ) : error ? (

            <div className="cal-alumno-vacio">
              <CalendarDays size={38} />

              <strong>No se pudo cargar el horario</strong>

              <span>{error}</span>

              <button
                className="card-button"
                onClick={cargarHorario}
              >
                Intentar nuevamente
              </button>
            </div>

          ) : horario ? (

            <div className="cal-alumno-horario">

              <div className="cal-alumno-imagen">
                <img
                  src={horario.imagen_url}
                  alt={`Horario escolar de ${curso}`}
                />
              </div>

              <p className="cal-alumno-fecha">
                <ImageIcon size={16} />

                Última actualización:{" "}
                {horario.actualizado_en
                  ? new Date(
                      horario.actualizado_en
                    ).toLocaleString("es-AR")
                  : "Sin fecha disponible"}
              </p>

            </div>

          ) : (

            <div className="cal-alumno-vacio">

              <CalendarDays size={42} />

              <strong>
                Todavía no hay un horario disponible
              </strong>

              <span>
                El administrador aún no cargó el horario
                correspondiente a {curso}.
              </span>

            </div>

          )}

        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <div className="copyright">
          © 2026 PROA Despeñaderos · Todos los derechos reservados
        </div>

      </footer>

    </div>
  );
};

export default CalendarioAlumno;
