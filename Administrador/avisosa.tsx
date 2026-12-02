
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Bell,
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  CalendarDays,
  RefreshCw,
  Star,
  Users,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "../global.css";

interface Aviso {
  id: number;
  titulo: string;
  curso: string;
  descripcion: string;
  fecha: string;
  created_at?: string;
  importante?: boolean;
}

interface FormularioAviso {
  titulo: string;
  curso: string;
  descripcion: string;
  fecha: string;
  importante: boolean;
}

const formularioInicial: FormularioAviso = {
  titulo: "",
  curso: "",
  descripcion: "",
  fecha: "",
  importante: false,
};

const cursos = [
  "1° Año",
  "2° Año",
  "3° Año",
  "4° Año",
  "5° Año",
  "6° Año",
];

function AvisosAdmin() {
  const navigate = useNavigate();

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [formulario, setFormulario] =
    useState<FormularioAviso>({ ...formularioInicial });
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  useEffect(() => {
  console.log("Estado del formulario:", mostrarFormulario);
}, [mostrarFormulario]);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCurso, setFiltroCurso] = useState("Todos");
  const [filtroFecha, setFiltroFecha] = useState("Todos");
  const [soloImportantes, setSoloImportantes] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState("");
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const cargarAvisos = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");

    const { data, error } = await supabase
      .from("avisos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error al cargar avisos:", error.message);
      setErrorCarga(error.message);
    } else {
      setAvisos((data || []) as Aviso[]);
    }

    setCargando(false);
  }, []);

  useEffect(() => {
    void cargarAvisos();
  }, [cargarAvisos]);



const abrirFormulario = () => {
  console.log("Clic en NUEVO AVISO");

  setFormulario({ ...formularioInicial });
  setEditandoId(null);
  setMostrarFormulario(true);

  setTimeout(() => {
    document
      .getElementById("formulario-aviso-admin")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
};



  const cerrarFormulario = () => {
    setMostrarFormulario(false);
    setFormulario({ ...formularioInicial });
    setEditandoId(null);
  };

  const manejarCambio = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked =
      e.target instanceof HTMLInputElement ? e.target.checked : false;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const guardarAviso = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (
      !formulario.titulo.trim() ||
      !formulario.curso ||
      !formulario.descripcion.trim() ||
      !formulario.fecha
    ) {
      alert("Completá todos los campos obligatorios.");
      return;
    }

    setGuardando(true);

    const datos = {
      titulo: formulario.titulo.trim(),
      curso: formulario.curso,
      descripcion: formulario.descripcion.trim(),
      fecha: formulario.fecha,
      importante: formulario.importante,
    };

    const resultado =
      editandoId !== null
        ? await supabase
            .from("avisos")
            .update(datos)
            .eq("id", editandoId)
        : await supabase.from("avisos").insert([datos]);

    if (resultado.error) {
      console.error("Error al guardar aviso:", resultado.error.message);
      alert(
        `No se pudo guardar el aviso: ${resultado.error.message}`
      );
      setGuardando(false);
      return;
    }

    const estabaEditando = editandoId !== null;

    cerrarFormulario();
    await cargarAvisos();
    setGuardando(false);

    alert(
      estabaEditando
        ? "Aviso actualizado correctamente."
        : "Aviso publicado correctamente."
    );
  };

  const editarAviso = (aviso: Aviso) => {
    setFormulario({
      titulo: aviso.titulo,
      curso: aviso.curso,
      descripcion: aviso.descripcion,
      fecha: aviso.fecha,
      importante: aviso.importante ?? false,
    });

    setEditandoId(aviso.id);
    setMostrarFormulario(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const eliminarAviso = async (id: number) => {
    if (
      !window.confirm(
        "¿Seguro que querés eliminar este aviso? Esta acción no se puede deshacer."
      )
    ) {
      return;
    }

    setEliminandoId(id);

    const { error } = await supabase
      .from("avisos")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error al eliminar aviso:", error.message);
      alert(`No se pudo eliminar el aviso: ${error.message}`);
    } else {
      await cargarAvisos();
    }

    setEliminandoId(null);
  };

  const cambiarImportancia = async (aviso: Aviso) => {
    const { error } = await supabase
      .from("avisos")
      .update({ importante: !aviso.importante })
      .eq("id", aviso.id);

    if (error) {
      console.error("Error al destacar aviso:", error.message);
      alert(`No se pudo actualizar la importancia: ${error.message}`);
      return;
    }

    await cargarAvisos();
  };

  const mostrarFecha = (fecha: string) => {
    if (!fecha) return "Sin fecha";

    const partes = fecha.split("-");

    return partes.length === 3
      ? `${partes[2]}/${partes[1]}/${partes[0]}`
      : fecha;
  };

  const avisosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return avisos.filter((aviso) => {
      const coincideTexto =
        !texto ||
        aviso.titulo.toLowerCase().includes(texto) ||
        aviso.descripcion.toLowerCase().includes(texto) ||
        aviso.curso.toLowerCase().includes(texto);

      const coincideCurso =
        filtroCurso === "Todos" || aviso.curso === filtroCurso;

      const fechaAviso = new Date(`${aviso.fecha}T00:00:00`);

      const coincideFecha =
        filtroFecha === "Todos" ||
        (filtroFecha === "Recientes" &&
          fechaAviso >= new Date(hoy.getTime() - 7 * 86400000) &&
          fechaAviso <= hoy) ||
        (filtroFecha === "Futuros" && fechaAviso >= hoy) ||
        (filtroFecha === "Pasados" && fechaAviso < hoy);

      return (
        coincideTexto &&
        coincideCurso &&
        coincideFecha &&
        (!soloImportantes || aviso.importante === true)
      );
    });
  }, [
    avisos,
    busqueda,
    filtroCurso,
    filtroFecha,
    soloImportantes,
  ]);

  const importantes = avisos.filter(
    (aviso) => aviso.importante
  ).length;

  const cursosAlcanzados = new Set(
    avisos.map((aviso) => aviso.curso)
  ).size;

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

      <main className="profesor-contenido">
        <section className="profesor-bienvenida">
          <div>
            <span className="profesor-subtitulo">
              GESTIÓN INSTITUCIONAL
            </span>
            <h2>Avisos escolares</h2>
            <p>
              Administrá los comunicados oficiales y la información
              importante de la comunidad educativa.
            </p>
          </div>

          <div className="profesor-icono">
            <Bell />
          </div>
        </section>

        <section className="profesor-seccion">
          <div className="avisos-encabezado">
            <div className="avisos-titulo">
              <div className="avisos-icono-principal">
                <Megaphone />
              </div>
              <div>
                <span>ADMINISTRACIÓN</span>
                <h2>Centro de comunicados</h2>
                <p>
                  Gestioná, buscá y organizá los avisos escolares.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="nuevo-aviso-btn"
              onClick={abrirFormulario}
            >
              <Plus />
              NUEVO AVISO
            </button>
          </div>

          <div className="lista-avisos">
            <article className="aviso-card">
              <div className="aviso-card-icono">
                <Bell />
              </div>
              <div className="aviso-card-contenido">
                <span className="aviso-curso">TOTAL</span>
                <h3>{avisos.length}</h3>
                <p>Avisos registrados</p>
              </div>
            </article>

            <article className="aviso-card">
              <div className="aviso-card-icono">
                <Users />
              </div>
              <div className="aviso-card-contenido">
                <span className="aviso-curso">DESTINATARIOS</span>
                <h3>{cursosAlcanzados}</h3>
                <p>Cursos alcanzados</p>
              </div>
            </article>

            <article className="aviso-card">
              <div className="aviso-card-icono">
                <Star />
              </div>
              <div className="aviso-card-contenido">
                <span className="aviso-curso">IMPORTANTES</span>
                <h3>{importantes}</h3>
                <p>Avisos destacados</p>
              </div>
            </article>
          </div>

          {mostrarFormulario && (
            <section
              id="formulario-aviso-admin"
className="aviso-formulario"
              style={{
                display: "block",
                visibility: "visible",
                opacity: 1,
                position: "relative",
                zIndex: 5,
                width: "100%",
                margin: "24px 0",
                padding: "24px",
                background: "#ffffff",
                border: "1px solid #dce5ef",
                borderRadius: "14px",
                boxSizing: "border-box",
              }}
            >
              <div className="aviso-formulario-titulo">
                <div>
                  <span>
                    {editandoId !== null
                      ? "MODIFICAR AVISO"
                      : "NUEVO AVISO"}
                  </span>
                  <h2>
                    {editandoId !== null
                      ? "Editar comunicado"
                      : "Crear comunicado"}
                  </h2>
                </div>

                <button
                  type="button"
                  className="cerrar-aviso-formulario"
                  onClick={cerrarFormulario}
                  aria-label="Cerrar formulario"
                >
                  <X />
                </button>
              </div>

              <form onSubmit={guardarAviso}>
                <div className="formulario-grid">
                  <div className="campo campo-completo">
                    <label htmlFor="titulo-aviso">
                      Título *
                    </label>
                    <input
                      id="titulo-aviso"
                      name="titulo"
                      value={formulario.titulo}
                      onChange={manejarCambio}
                      placeholder="Ej.: Reunión de familias"
                      maxLength={120}
                      required
                    />
                  </div>

                  <div className="campo">
                    <label htmlFor="curso-aviso">
                      Destinatarios *
                    </label>
                    <select
                      id="curso-aviso"
                      name="curso"
                      value={formulario.curso}
                      onChange={manejarCambio}
                      required
                    >
                      <option value="">
                        Seleccionar curso
                      </option>
                      {cursos.map((curso) => (
                        <option key={curso} value={curso}>
                          {curso}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="campo">
                    <label htmlFor="fecha-aviso">
                      Fecha *
                    </label>
                    <input
                      id="fecha-aviso"
                      type="date"
                      name="fecha"
                      value={formulario.fecha}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  <div className="campo campo-completo">
                    <label htmlFor="descripcion-aviso">
                      Descripción *
                    </label>
                    <textarea
                      id="descripcion-aviso"
                      name="descripcion"
                      value={formulario.descripcion}
                      onChange={manejarCambio}
                      placeholder="Escribí el comunicado completo..."
                      rows={5}
                      maxLength={3000}
                      required
                    />
                    <small>
                      {formulario.descripcion.length}/3000 caracteres
                    </small>
                  </div>

                  <div className="campo campo-completo">
                    <label>
                      <input
                        type="checkbox"
                        name="importante"
                        checked={formulario.importante}
                        onChange={manejarCambio}
                      />
                      {" "}Destacar como aviso importante
                    </label>
                  </div>
                </div>

                <div className="formulario-botones">
                  <button
                    type="button"
                    className="cancelar-btn"
                    onClick={cerrarFormulario}
                    disabled={guardando}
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
                        : "PUBLICAR AVISO"}
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="avisos-publicados">
            <div className="avisos-publicados-titulo">
              <div>
                <h2>Avisos publicados</h2>
                <p>
                  {avisosFiltrados.length} de {avisos.length} comunicados
                </p>
              </div>

              <button
                type="button"
                onClick={() => void cargarAvisos()}
                disabled={cargando}
                title="Actualizar avisos"
              >
                <RefreshCw />
              </button>
            </div>

            <div className="formulario-grid">
              <div className="campo campo-completo">
                <label htmlFor="buscar-admin">
                  <Search size={16} /> Buscar
                </label>
                <input
                  id="buscar-admin"
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por título, contenido o curso..."
                />
              </div>

              <div className="campo">
                <label htmlFor="filtrar-curso">
                  Filtrar por curso
                </label>
                <select
                  id="filtrar-curso"
                  value={filtroCurso}
                  onChange={(e) => setFiltroCurso(e.target.value)}
                >
                  <option value="Todos">Todos los cursos</option>
                  {cursos.map((curso) => (
                    <option key={curso} value={curso}>
                      {curso}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label htmlFor="filtrar-fecha">
                  Filtrar por fecha
                </label>
                <select
                  id="filtrar-fecha"
                  value={filtroFecha}
                  onChange={(e) => setFiltroFecha(e.target.value)}
                >
                  <option value="Todos">Todas las fechas</option>
                  <option value="Recientes">Últimos 7 días</option>
                  <option value="Futuros">Hoy y próximos</option>
                  <option value="Pasados">Anteriores a hoy</option>
                </select>
              </div>

              <div className="campo campo-completo">
                <label>
                  <input
                    type="checkbox"
                    checked={soloImportantes}
                    onChange={(e) =>
                      setSoloImportantes(e.target.checked)
                    }
                  />
                  {" "}Mostrar solo avisos importantes
                </label>
              </div>
            </div>

            <div className="formulario-botones">
              <button
                type="button"
                className="cancelar-btn"
                onClick={() => {
                  setBusqueda("");
                  setFiltroCurso("Todos");
                  setFiltroFecha("Todos");
                  setSoloImportantes(false);
                }}
              >
                LIMPIAR FILTROS
              </button>
            </div>

            {cargando ? (
              <div className="sin-avisos">
                <RefreshCw />
                <h3>Cargando avisos...</h3>
              </div>
            ) : errorCarga ? (
              <div className="sin-avisos">
                <AlertCircle />
                <h3>No se pudieron cargar los avisos</h3>
                <p>{errorCarga}</p>
                <button
                  type="button"
                  onClick={() => void cargarAvisos()}
                >
                  REINTENTAR
                </button>
              </div>
            ) : avisosFiltrados.length === 0 ? (
              <div className="sin-avisos">
                <Megaphone />
                <h3>
                  {avisos.length === 0
                    ? "Todavía no hay avisos publicados"
                    : "No se encontraron resultados"}
                </h3>
                <p>
                  {avisos.length === 0
                    ? "Creá un comunicado para comenzar."
                    : "Probá modificando los filtros."}
                </p>
                {avisos.length === 0 && (
                  <button
  type="button"
  className="nuevo-aviso-btn"
  onClick={abrirFormulario}
>
  <Plus />
  NUEVO AVISO
</button>



                )}
              </div>
            ) : (
              <div className="lista-avisos">
                {avisosFiltrados.map((aviso) => (
                  <article
                    className="aviso-card"
                    key={aviso.id}
                  >
                    <div className="aviso-card-icono">
                      {aviso.importante ? <Star /> : <Megaphone />}
                    </div>

                    <div className="aviso-card-contenido">
                      <span className="aviso-curso">
                        {aviso.curso}
                      </span>

                      {aviso.importante && (
                        <span className="aviso-curso">
                          AVISO IMPORTANTE
                        </span>
                      )}

                      <h3>{aviso.titulo}</h3>
                      <p>{aviso.descripcion}</p>

                      <span className="aviso-fecha">
                        <CalendarDays size={14} />
                        Fecha: {mostrarFecha(aviso.fecha)}
                      </span>
                    </div>

                    <div className="aviso-acciones">
                      <button
                        type="button"
                        className="editar-tarea"
                        onClick={() =>
                          void cambiarImportancia(aviso)
                        }
                        title="Cambiar importancia"
                      >
                        <Star />
                      </button>

                      <button
                        type="button"
                        className="editar-tarea"
                        onClick={() => editarAviso(aviso)}
                        title="Editar aviso"
                      >
                        <Pencil />
                      </button>

                      <button
                        type="button"
                        className="eliminar-tarea"
                        onClick={() =>
                          void eliminarAviso(aviso.id)
                        }
                        disabled={eliminandoId === aviso.id}
                        title="Eliminar aviso"
                      >
                        {eliminandoId === aviso.id
                          ? <RefreshCw />
                          : <Trash2 />}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>

      <footer className="footer">
        <div className="copyright">
          © 2026 PROA Despeñaderos · Todos los derechos reservados
        </div>
      </footer>
    </div>
  );
}

export default AvisosAdmin;
