import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Utensils } from "lucide-react";
import { supabase } from "../lib/supabase";
import "../global.css";

interface Menu {
  id?: number;
  fecha: string;
  plato: string;
  postre: string;
}

const meses: Record<string, number> = {
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

const nombresMeses = Object.keys(meses);

function normalizarFecha(fecha: string) {
  if (!fecha) return "";
  return String(fecha).substring(0, 10);
}

function obtenerFechaHoy() {
  const hoy = new Date();

  return `${hoy.getFullYear()}-${String(
    hoy.getMonth() + 1
  ).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
}

export default function Paicor() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [mesActivo, setMesActivo] = useState("agosto");
  const [menuSeleccionado, setMenuSeleccionado] =
    useState<Menu | null>(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);

  // ==========================================
  // CARGAR MENÚS DESDE SUPABASE
  // ==========================================

  useEffect(() => {
    let activo = true;

    async function cargarMenus() {
      const { data, error } = await supabase
        .from("menus")
        .select("*")
        .order("fecha", { ascending: true });

      if (!activo) return;

      if (error) {
        console.error("Error al obtener los menús:", error);
        setMenus([]);
      } else {
        setMenus(
          (data || []).map((menu) => ({
            ...menu,
            fecha: normalizarFecha(menu.fecha),
          }))
        );
      }

      setCargando(false);
    }

    cargarMenus();

    function actualizarAlVolver() {
      if (document.visibilityState === "visible") {
        cargarMenus();
      }
    }

    document.addEventListener(
      "visibilitychange",
      actualizarAlVolver
    );

    return () => {
      activo = false;
      document.removeEventListener(
        "visibilitychange",
        actualizarAlVolver
      );
    };
  }, []);

  // ==========================================
  // OBTENER EL MENÚ DE HOY
  // ==========================================

  const fechaHoy = obtenerFechaHoy();

  const menuHoy =
    menus.find(
      (menu) => normalizarFecha(menu.fecha) === fechaHoy
    ) || null;

  // ==========================================
  // ABRIR MENÚ DEL CALENDARIO
  // ==========================================

  function abrirMenu(fecha: string) {
    const menu = menus.find(
      (m) => normalizarFecha(m.fecha) === fecha
    );

    setFechaSeleccionada(fecha);
    setMenuSeleccionado(menu || null);
    setModalAbierto(true);
  }

  // ==========================================
  // CERRAR MODAL
  // ==========================================

  function cerrarMenu() {
    setModalAbierto(false);
    setMenuSeleccionado(null);
  }

  // ==========================================
  // GENERAR CALENDARIO
  // ==========================================

  function generarCalendario() {
    const numeroMes = meses[mesActivo];

    const primerDia = new Date(2026, numeroMes - 1, 1);
    const diaInicio = primerDia.getDay();

    // Ajustar el calendario para comenzar el lunes.
    const espacios = diaInicio === 0 ? 4 : diaInicio - 1;

    const cantidadDias = new Date(
      2026,
      numeroMes,
      0
    ).getDate();

    const dias: ReactNode[] = [];

    for (let i = 0; i < espacios; i++) {
      dias.push(
        <div key={`vacio-${i}`} className="vacio" />
      );
    }

    for (let dia = 1; dia <= cantidadDias; dia++) {
      const fechaActual = new Date(
        2026,
        numeroMes - 1,
        dia
      );

      const diaSemana = fechaActual.getDay();

      // No mostrar sábados ni domingos.
      if (diaSemana === 0 || diaSemana === 6) {
        continue;
      }

      const fechaCompleta =
        `2026-${String(numeroMes).padStart(2, "0")}-${String(
          dia
        ).padStart(2, "0")}`;

      const tieneMenu = menus.some(
        (menu) =>
          normalizarFecha(menu.fecha) === fechaCompleta
      );

      dias.push(
        <div
          key={fechaCompleta}
          className={`dia ${tieneMenu ? "con-menu" : ""}`}
          onClick={() => abrirMenu(fechaCompleta)}
        >
          {dia}
        </div>
      );
    }

    return dias;
  }
const navigate = useNavigate();
  return (
    <div className="paicor-page">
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

        <div className="titulo-sistema">PAICOR</div>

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
        <button
          className="activo"
          onClick={() => navigate("/alumno/perfil")}
        >
          Perfil
        </button>
<button onClick={() => navigate("/alumno/calendario")}>
         Horario
        </button>
       
      
      </nav>

     <main className="paicor-contenido">

  {/* TÍTULO DE LA SECCIÓN */}
  <section className="paicor-titulo">
    <div className="paicor-titulo-texto">
      <span>ESPACIO DEL ALUMNO</span>
      <h2>Menú PAICOR</h2>
      <p>
        Consultá los cronogramas mensuales y conocé el menú
        disponible para hoy.
      </p>
    </div>

    <div className="paicor-titulo-icon">
      <Utensils />
    </div>
  </section>

  {/* MENÚ DE HOY */}
  <section className="paicor-menu-hoy">

    <h2>Menú de hoy</h2>

    {cargando ? (
      <>
        <p id="plato-dia">Cargando menú...</p>
        <p id="postre-dia">Cargando postre...</p>
      </>
    ) : menuHoy ? (
      <>
        <p id="plato-dia">
          🍽 Plato: {menuHoy.plato || "Sin plato cargado"}
        </p>

        <p id="postre-dia">
          🍮 Postre: {menuHoy.postre || "Sin postre cargado"}
        </p>
      </>
    ) : (
      <>
        <p id="plato-dia">
          No hay menú cargado para hoy.
        </p>

        <p id="postre-dia">
          El menú aparecerá aquí cuando el administrador
          lo cargue en el sistema.
        </p>
      </>
    )}

  </section>

</main>

      {/* CRONOGRAMA */}

      <section className="cronograma">
        <div className="selector-meses">
          {nombresMeses.map((mes) => (
            <button
              key={mes}
              className={`mes ${mesActivo === mes ? "activo" : ""}`}
              onClick={() => setMesActivo(mes)}
            >
              {mes.charAt(0).toUpperCase() + mes.slice(1)}
            </button>
          ))}
        </div>

        <div className="calendario visible">
          <h2>{mesActivo.toUpperCase()} 2026</h2>

          <div className="calendario-grid">
            {[
              "Lunes",
              "Martes",
              "Miércoles",
              "Jueves",
              "Viernes",
            ].map((dia) => (
              <div key={dia} className="encabezado">
                {dia}
              </div>
            ))}

            {generarCalendario()}
          </div>
        </div>
      </section>

      {/* MODAL DEL CALENDARIO */}

      {modalAbierto && (
        <div className="modal" onClick={cerrarMenu}>
          <div
            className="contenido-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="cerrar" onClick={cerrarMenu}>
              ×
            </button>

            <h2>{fechaSeleccionada}</h2>

            {menuSeleccionado ? (
              <>
                <h3>🍽 Plato</h3>
                <p>{menuSeleccionado.plato || "Sin plato cargado"}</p>

                <h3>🍮 Postre</h3>
                <p>{menuSeleccionado.postre || "Sin postre cargado"}</p>
              </>
            ) : (
              <p>No hay menú cargado para esta fecha.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}