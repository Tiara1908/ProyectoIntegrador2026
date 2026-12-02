import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, Search, Users } from "lucide-react";
import { supabase } from "../lib/supabase";
import "../global.css";

interface Usuario {
  id: string;
  nombre: string | null;
  apellido: string | null;
  usuario: string | null;
  email: string | null;
  rol: string | null;
  fecha_registro: string | null;
}

function UsuariosAdmin() {
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");

  const cargarUsuarios = async () => {
    setCargando(true);
    setMensaje("");
    const { data: sesionData, error: errorSesion } =
  await supabase.auth.getSession();

console.log("¿HAY SESIÓN?", !!sesionData.session);
console.log(
  "USUARIO AUTENTICADO:",
  sesionData.session?.user?.id
);
console.log("ERROR DE SESIÓN:", errorSesion);

    const { data, error } = await supabase
      .from("perfiles")
      .select("id, nombre, apellido, usuario, email, rol, fecha_registro")
      .order("nombre", { ascending: true });
console.log("USUARIOS RECIBIDOS:", data);
console.log("ERROR DE SUPABASE:", error);
    if (error) {
      console.error("Error al cargar usuarios:", error);
      setMensaje("No se pudieron cargar los usuarios. Revisá los permisos de Supabase.");
      setUsuarios([]);
    } else {
      setUsuarios((data ?? []) as Usuario[]);
    }

    setCargando(false);
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const usuariosFiltrados = usuarios.filter((u) => {
    const texto = busqueda.toLowerCase().trim();

    return [
      u.nombre,
      u.apellido,
      u.usuario,
      u.email,
      u.rol,
    ].some((dato) => (dato ?? "").toLowerCase().includes(texto));
  });

  const cantidadAlumnos = usuarios.filter(
    (u) => u.rol?.toLowerCase() === "alumno"
  ).length;

  const cantidadProfesores = usuarios.filter(
    (u) => u.rol?.toLowerCase() === "profesor"
  ).length;

  const cantidadAdministradores = usuarios.filter(
    (u) => u.rol?.toLowerCase() === "administrador"
  ).length;

  const formatearFecha = (fecha: string | null) => {
    if (!fecha) return "Sin fecha";

    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) return "Sin fecha";

    return fechaValida.toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="pagina">
     

<header className="header">
  <div className="logo-section">
    <img src="/logop.jpg" alt="Logo PROA" className="logo" />

    <div className="logo-text">
      <h1>PROA</h1>
      <span>Despeñaderos</span>
    </div>
  </div>

  <h2 className="titulo-sistema">
    SISTEMA DE GESTIÓN ESCOLAR
  </h2>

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
            <h2>
              <Users
                size={27}
                style={{ display: "inline", marginRight: 10 }}
              />
              Usuarios registrados
            </h2>

            <p className="profesor-subtitulo">
              Consultá las cuentas y sus datos de registro.
            </p>
          </div>

          <button
            type="button"
            className="volver-btn"
            onClick={cargarUsuarios}
            disabled={cargando}
          >
            <RefreshCw size={17} />
            Actualizar
          </button>
        </section>

        <section className="profesor-tarjetas">
          <article className="profesor-tarjeta">
            <div className="profesor-tarjeta-icono azul">
              <Users size={25} />
            </div>
            <div>
              <p>Total de usuarios</p>
              <h3>{usuarios.length}</h3>
            </div>
          </article>

          <article className="profesor-tarjeta">
            <div className="profesor-tarjeta-icono celeste">
              <Users size={25} />
            </div>
            <div>
              <p>Alumnos</p>
              <h3>{cantidadAlumnos}</h3>
            </div>
          </article>

          <article className="profesor-tarjeta">
            <div className="profesor-tarjeta-icono rojo">
              <Users size={25} />
            </div>
            <div>
              <p>Profesores</p>
              <h3>{cantidadProfesores}</h3>
            </div>
          </article>

          <article className="profesor-tarjeta">
            <div className="profesor-tarjeta-icono oscuro">
              <Users size={25} />
            </div>
            <div>
              <p>Administradores</p>
              <h3>{cantidadAdministradores}</h3>
            </div>
          </article>
        </section>

        <section className="profesor-seccion">
          <h3 className="profesor-seccion-titulo">
            Listado de cuentas
          </h3>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 15px",
              border: "1px solid #CED9D8",
              borderRadius: 10,
              background: "#FFFFFF",
              maxWidth: 500,
              margin: "18px 0",
            }}
          >
            <Search size={19} color="#68899C" />

            <input
              type="text"
              placeholder="Buscar por nombre, usuario, correo o rol..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                width: "100%",
                background: "transparent",
                fontSize: 14,
              }}
            />
          </div>

          {mensaje && (
            <p style={{ color: "#B42318", margin: "15px 0" }}>
              {mensaje}
            </p>
          )}

          {cargando ? (
            <p style={{ padding: 20 }}>Cargando usuarios...</p>
          ) : !mensaje && usuariosFiltrados.length === 0 ? (
            <p style={{ padding: 20 }}>
              {usuarios.length === 0
                ? "Todavía no hay usuarios registrados."
                : "No se encontraron usuarios con esa búsqueda."}
            </p>
          ) : (
            <div style={{ width: "100%", overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  background: "#FFFFFF",
                  minWidth: 950,
                }}
              >
                <thead>
                  <tr style={{ background: "#F4F7FB", textAlign: "left" }}>
                    {[
                      "Nombre",
                      "Apellido",
                      "Usuario",
                      "Correo electrónico",
                      "Rol",
                      "Fecha de registro",
                    ].map((titulo) => (
                      <th
                        key={titulo}
                        style={{
                          padding: "14px 12px",
                          borderBottom: "1px solid #CED9D8",
                          color: "#061D33",
                          fontSize: 13,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {titulo}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {usuariosFiltrados.map((u) => (
                    <tr key={u.id}>
                      <td style={celda}>{u.nombre || "Sin nombre"}</td>
                      <td style={celda}>{u.apellido || "—"}</td>
                      <td style={celda}>{u.usuario || "—"}</td>
                      <td style={celda}>{u.email || "—"}</td>
                      <td style={celda}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "5px 9px",
                            borderRadius: 20,
                            background: "#EAF1F7",
                            color: "#093552",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {u.rol || "Sin rol"}
                        </span>
                      </td>
                      <td style={celda}>
                        {formatearFecha(u.fecha_registro)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

const celda: React.CSSProperties = {
  padding: "13px 12px",
  borderBottom: "1px solid #E3E9EC",
  color: "#263746",
  fontSize: 13,
  verticalAlign: "top",
};

export default UsuariosAdmin;