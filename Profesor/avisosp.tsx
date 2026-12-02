
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  CalendarDays,
  RefreshCw,
  Star,
  Filter,
  Users,
  Bell,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "../global.css";

interface Aviso {
  id: number;
  titulo: string;
  curso: string;
  materia: string;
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

const formularioVacio: FormularioAviso = {
  titulo: "",
  curso: "",
  descripcion: "",
  fecha: "",
  importante: false,
};

const cursos = [
  "Todos los cursos",
  "1° Año",
  "2° Año",
  "3° Año",
  "4° Año",
  "5° Año",
  "6° Año",
];

const AvisosAdmin: React.FC = () => {
  const navigate = useNavigate();

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [nuevoAviso, setNuevoAviso] =
    useState<FormularioAviso>({ ...formularioVacio });

  const [materiaProfesor, setMateriaProfesor] = useState("");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroCurso, setFiltroCurso] = useState("Todos");
  const [filtroFecha, setFiltroFecha] = useState("Todos");
  const [soloImportantes, setSoloImportantes] = useState(false);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [errorCarga, setErrorCarga] = useState("");

  const cargarAvisos = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");

    try {
      const { data: usuarioData, error: usuarioError } =
        await supabase.auth.getUser();

      if (usuarioError || !usuarioData.user) {
        throw new Error("No se pudo identificar al usuario.");
      }

      const { data: perfil, error: perfilError } = await supabase
        .from("perfiles")
        .select("rol, materia")
        .eq("id", usuarioData.user.id)
        .single();

      if (perfilError || !perfil) {
        throw new Error("No se pudo obtener el perfil del profesor.");
      }

      if (perfil.rol !== "profesor" || !perfil.materia?.trim()) {
        throw new Error(
          "Tu usuario no tiene una materia asignada o no tiene permisos de profesor."
        );
      }

      setMateriaProfesor(perfil.materia);

      const { data, error } = await supabase
        .from("avisos")
        .select("*")
        .eq("materia", perfil.materia)
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setAvisos((data || []) as Aviso[]);
    } catch (error) {
      console.error("Error al cargar avisos:", error);
      setErrorCarga(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los avisos."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarAvisos();
  }, [cargarAvisos]);

  const mostrarFecha = (fecha: string) => {
    if (!fecha) return "Sin fecha";

    const partes = fecha.split("-");

    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
  };

  const manejarCambio = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked =
      e.target instanceof HTMLInputElement ? e.target.checked : false;

    setNuevoAviso((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const limpiarFormulario = () => {
    setNuevoAviso({ ...formularioVacio });
    setEditandoId(null);
    setMostrarFormulario(false);
  };

  const abrirFormulario = () => {
    if (!materiaProfesor) {
      alert("No tenés una materia asignada.");
      return;
    }

    setNuevoAviso({ ...formularioVacio });
    setEditandoId(null);
    setMostrarFormulario(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const guardarAviso = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!materiaProfesor) {
      alert("No se encontró tu materia asignada.");
      return;
    }

    if (
      !nuevoAviso.titulo.trim() ||
      !nuevoAviso.curso ||
      !nuevoAviso.descripcion.trim() ||
      !nuevoAviso.fecha
    ) {
      alert("Completá todos los campos obligatorios.");
      return;
    }

    setGuardando(true);

    const estabaEditando = editandoId !== null;

    const datosAviso = {
      titulo: nuevoAviso.titulo.trim(),
      curso: nuevoAviso.curso,
      materia: materiaProfesor,
      descripcion: nuevoAviso.descripcion.trim(),
      fecha: nuevoAviso.fecha,
      importante: nuevoAviso.importante,
    };

    const resultado = estabaEditando
      ? await supabase
          .from("avisos")
          .update(datosAviso)
          .eq("id", editandoId)
          .eq("materia", materiaProfesor)
      : await supabase
          .from("avisos")
          .insert([datosAviso]);

    if (resultado.error) {
      console.error("Error al guardar aviso:", resultado.error.message);
      alert(
        "No se pudo guardar el aviso. Verificá las columnas y los permisos de Supabase."
      );
      setGuardando(false);
      return;
    }

    limpiarFormulario();
    await cargarAvisos();
    setGuardando(false);

    alert(
      estabaEditando
        ? "Aviso actualizado correctamente."
        : "Aviso publicado correctamente."
    );
  };

  const editarAviso = (aviso: Aviso) => {
    if (aviso.materia !== materiaProfesor) {
      alert("No tenés permiso para editar este aviso.");
      return;
    }

    setNuevoAviso({
      titulo: aviso.titulo,
      curso: aviso.curso,
      descripcion: aviso.descripcion,
      fecha: aviso.fecha,
      importante: aviso.importante ?? false,
    });

    setEditandoId(aviso.id);
    setMostrarFormulario(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const eliminarAviso = async (id: number) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que querés eliminar este aviso? Esta acción no se puede deshacer."
    );

    if (!confirmar) return;

    setEliminandoId(id);

    const { error } = await supabase
      .from("avisos")
      .delete()
      .eq("id", id)
      .eq("materia", materiaProfesor);

    if (error) {
      console.error("Error al eliminar aviso:", error.message);
      alert("No se pudo eliminar el aviso. Revisá los permisos.");
      setEliminandoId(null);
      return;
    }

    await cargarAvisos();
    setEliminandoId(null);
  };

  const cambiarImportancia = async (aviso: Aviso) => {
    if (aviso.materia !== materiaProfesor) {
      alert("No tenés permiso para modificar este aviso.");
      return;
    }

    const { error } = await supabase
      .from("avisos")
      .update({ importante: !aviso.importante })
      .eq("id", aviso.id)
      .eq("materia", materiaProfesor);

    if (error) {
      console.error("Error al actualizar importancia:", error.message);
      alert("No se pudo cambiar la importancia del aviso.");
      return;
    }

    await cargarAvisos();
  };

  const avisosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return avisos.filter((aviso) => {
      const coincideTexto =
        !texto ||
        aviso.titulo.toLowerCase().includes(texto) ||
        aviso.descripcion.toLowerCase().includes(texto) ||
        aviso.curso.toLowerCase().includes(texto);

      const coincideCurso =
        filtroCurso === "Todos" || aviso.curso === filtroCurso;

      const coincideImportancia =
        !soloImportantes || aviso.importante === true;

      let coincideFecha = true;

      if (filtroFecha === "Recientes") {
        const limite = new Date();
        limite.setDate(limite.getDate() - 7);

        coincideFecha =
          new Date(`${aviso.fecha}T00:00:00`) >= limite;
      }

      if (filtroFecha === "Futuros") {
        coincideFecha =
          new Date(`${aviso.fecha}T00:00:00`) >=
          new Date(new Date().toDateString());
      }

      if (filtroFecha === "Pasados") {
        coincideFecha =
          new Date(`${aviso.fecha}T00:00:00`) <
          new Date(new Date().toDateString());
      }

      return (
        coincideTexto &&
        coincideCurso &&
        coincideImportancia &&
        coincideFecha
      );
    });
  }, [avisos, busqueda, filtroCurso, filtroFecha, soloImportantes]);

  const cantidadCursos = new Set(
    avisos.map((aviso) => aviso.curso)
  ).size;

  const avisosImportantes = avisos.filter(
    (aviso) => aviso.importante
  ).length;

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
        <button onClick={() => navigate("/profesor")}>
          Inicio
        </button>

        <button onClick={() => navigate("/profesor/tareas")}>
          Tareas
        </button>

        <button onClick={() => navigate("/profesor/examenes")}>
          Exámenes
        </button>

        <button
          className="activo"
          onClick={() => navigate("/profesor/avisos")}
        >
          Avisos
        </button>

        <button onClick={() => navigate("/profesor/entregas")}>
          Entregas
        </button>

        <button onClick={() => navigate("/profesor/perfil")}>
          Perfil
        </button>
      </nav>

      <main className="profesor-avisos-contenido">
        <section className="avisos-encabezado">
          <div className="avisos-titulo">
            <div className="avisos-icono-principal">
              <Megaphone />
            </div>

            <div>
              <span>GESTIÓN DE AVISOS</span>
              <h2>Avisos de mi materia</h2>
              <p>
                Publicá y administrá comunicados para los cursos
                correspondientes a tu materia.
              </p>
              {materiaProfesor && (
                <p>
                  <strong>Materia asignada: {materiaProfesor}</strong>
                </p>
              )}
            </div>
          </div>

          <button
            className="nuevo-aviso-btn"
            onClick={abrirFormulario}
            disabled={!materiaProfesor || cargando}
          >
            <Plus />
            NUEVO AVISO
          </button>
        </section>

        <section className="avisos-publicados">
          <div className="avisos-publicados-titulo">
            <div>
              <h2>Resumen de comunicados</h2>
              <p>Estado de los avisos de tu materia.</p>
            </div>

            <button
              type="button"
              onClick={() => void cargarAvisos()}
              disabled={cargando}
              title="Actualizar avisos"
              aria-label="Actualizar avisos"
            >
              <RefreshCw />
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
                <p>
                  {avisos.length === 1
                    ? "Aviso registrado"
                    : "Avisos registrados"}
                </p>
              </div>
            </article>

            <article className="aviso-card">
              <div className="aviso-card-icono">
                <Users />
              </div>
              <div className="aviso-card-contenido">
                <span className="aviso-curso">DISTRIBUCIÓN</span>
                <h3>{cantidadCursos}</h3>
                <p>
                  {cantidadCursos === 1
                    ? "Curso alcanzado"
                    : "Cursos alcanzados"}
                </p>
              </div>
            </article>

            <article className="aviso-card">
              <div className="aviso-card-icono">
                <Star />
              </div>
              <div className="aviso-card-contenido">
                <span className="aviso-curso">DESTACADOS</span>
                <h3>{avisosImportantes}</h3>
                <p>
                  {avisosImportantes === 1
                    ? "Aviso importante"
                    : "Avisos importantes"}
                </p>
              </div>
            </article>
          </div>
        </section>

        {mostrarFormulario && (
          <section className="aviso-formulario">
            <div className="aviso-formulario-titulo">
              <div>
                <span>
                  {editandoId !== null
                    ? "MODIFICAR COMUNICADO"
                    : "NUEVO COMUNICADO"}
                </span>

                <h2>
                  {editandoId !== null
                    ? "Editar aviso"
                    : "Crear un aviso"}
                </h2>
              </div>

              <button
                type="button"
                className="cerrar-aviso-formulario"
                onClick={limpiarFormulario}
                aria-label="Cerrar formulario"
              >
                <X />
              </button>
            </div>

            <form onSubmit={guardarAviso}>
              <div className="formulario-grid">
                <div className="campo campo-completo">
                  <label htmlFor="materia-aviso">
                    Mi materia
                  </label>
                  <input
                    id="materia-aviso"
                    type="text"
                    value={materiaProfesor}
                    readOnly
                  />
                </div>

                <div className="campo campo-completo">
                  <label htmlFor="titulo">
                    Título del aviso *
                  </label>
                  <input
                    id="titulo"
                    type="text"
                    name="titulo"
                    value={nuevoAviso.titulo}
                    onChange={manejarCambio}
                    placeholder="Ej.: Entrega de trabajo práctico"
                    maxLength={120}
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="curso">
                    Destinatarios *
                  </label>
                  <select
                    id="curso"
                    name="curso"
                    value={nuevoAviso.curso}
                    onChange={manejarCambio}
                    required
                  >
                    <option value="">
                      Seleccionar destinatarios
                    </option>
                    {cursos.map((curso) => (
                      <option key={curso} value={curso}>
                        {curso}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="campo">
                  <label htmlFor="fecha">
                    Fecha del aviso *
                  </label>
                  <input
                    id="fecha"
                    type="date"
                    name="fecha"
                    value={nuevoAviso.fecha}
                    onChange={manejarCambio}
                    required
                  />
                </div>

                <div className="campo campo-completo">
                  <label htmlFor="descripcion">
                    Contenido del aviso *
                  </label>
                  <textarea
                    id="descripcion"
                    name="descripcion"
                    value={nuevoAviso.descripcion}
                    onChange={manejarCambio}
                    placeholder="Escribí el comunicado completo..."
                    rows={5}
                    maxLength={3000}
                    required
                  />

                  <small>
                    {nuevoAviso.descripcion.length}/3000 caracteres
                  </small>
                </div>

                <div className="campo campo-completo">
                  <label>
                    <input
                      type="checkbox"
                      name="importante"
                      checked={nuevoAviso.importante}
                      onChange={manejarCambio}
                    />
                    {" "}Marcar como aviso importante
                  </label>
                </div>
              </div>

              <div className="formulario-botones">
                <button
                  type="button"
                  className="cancelar-btn"
                  onClick={limpiarFormulario}
                  disabled={guardando}
                >
                  CANCELAR
                </button>

                <button
                  type="submit"
                  className="publicar-btn"
                  disabled={guardando || !materiaProfesor}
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
              <h2>Administrar avisos</h2>
              <p>
                {avisosFiltrados.length} de {avisos.length} avisos
                encontrados
              </p>
            </div>
          </div>

          <div className="formulario-grid">
            <div className="campo campo-completo">
              <label htmlFor="buscar-aviso">
                <Search size={16} /> Buscar comunicados
              </label>
              <input
                id="buscar-aviso"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título, contenido o curso..."
              />
            </div>

            <div className="campo">
              <label htmlFor="filtro-curso">
                <Filter size={16} /> Filtrar por curso
              </label>
              <select
                id="filtro-curso"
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
              <label htmlFor="filtro-fecha">
                <CalendarDays size={16} /> Filtrar por fecha
              </label>
              <select
                id="filtro-fecha"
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
                {" "}Mostrar solamente avisos importantes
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
              <p>Estamos consultando la información guardada.</p>
            </div>
          ) : errorCarga ? (
            <div className="sin-avisos">
              <Megaphone />
              <h3>No se pudieron cargar los avisos</h3>
              <p>{errorCarga}</p>
              <button onClick={() => void cargarAvisos()}>
                <RefreshCw />
                REINTENTAR
              </button>
            </div>
          ) : avisosFiltrados.length === 0 ? (
            <div className="sin-avisos">
              <Megaphone />
              <h3>
                {avisos.length === 0
                  ? "Todavía no hay avisos de tu materia"
                  : "No se encontraron resultados"}
              </h3>
              <p>
                {avisos.length === 0
                  ? "Podés publicar el primer comunicado."
                  : "Probá cambiando los filtros de búsqueda."}
              </p>

              {avisos.length === 0 && (
                <button onClick={abrirFormulario}>
                  <Plus />
                  NUEVO AVISO
                </button>
              )}
            </div>
          ) : (
            <div className="lista-avisos">
              {avisosFiltrados.map((aviso) => (
                <article className="aviso-card" key={aviso.id}>
                  <div className="aviso-card-icono">
                    {aviso.importante ? <Star /> : <Megaphone />}
                  </div>

                  <div className="aviso-card-contenido">
                    <span className="aviso-curso">
                      {aviso.curso}
                    </span>

                    {aviso.importante && (
                      <span>
                        <Star size={14} /> AVISO IMPORTANTE
                      </span>
                    )}

                    <h3>{aviso.titulo}</h3>
                    <p>{aviso.descripcion}</p>

                    <span className="aviso-fecha">
                      <CalendarDays size={14} /> Fecha:{" "}
                      {mostrarFecha(aviso.fecha)}
                    </span>

                    {aviso.created_at && (
                      <span className="aviso-fecha">
                        <CheckCircle2 size={14} /> Registrado:{" "}
                        {new Date(aviso.created_at).toLocaleDateString(
                          "es-AR"
                        )}
                      </span>
                    )}
                  </div>

                  <div className="aviso-acciones">
                    <button
                      type="button"
                      className="editar-tarea"
                      onClick={() => void cambiarImportancia(aviso)}
                      title={
                        aviso.importante
                          ? "Quitar importancia"
                          : "Marcar como importante"
                      }
                      aria-label={
                        aviso.importante
                          ? "Quitar importancia"
                          : "Marcar como importante"
                      }
                    >
                      <Star />
                    </button>

                    <button
                      type="button"
                      className="editar-tarea"
                      onClick={() => editarAviso(aviso)}
                      title="Editar aviso"
                      aria-label="Editar aviso"
                    >
                      <Pencil />
                    </button>

                    <button
                      type="button"
                      className="eliminar-tarea"
                      onClick={() => void eliminarAviso(aviso.id)}
                      disabled={eliminandoId === aviso.id}
                      title="Eliminar aviso"
                      aria-label="Eliminar aviso"
                    >
                      {eliminandoId === aviso.id ? (
                        <RefreshCw />
                      ) : (
                        <Trash2 />
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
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

export default AvisosAdmin;
