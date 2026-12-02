
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useEffect } from "react";
import {
  Users,
  BookOpen,
  CalendarDays,
  Bell,
  LogOut,
  ArrowRight,
  Settings,
} from "lucide-react";
import "../global.css";

const InicioAdmin: React.FC = () => {
  const navigate = useNavigate();

  const cerrarSesion = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("No se pudo cerrar la sesión.");
      return;
    }

    navigate("/login");
  };
  const comprobarSesion = async () => {
    
  const { data, error } = await supabase.auth.getSession();

  console.log("SESIÓN EN EL PANEL:", data.session);
  console.log("ERROR DE SESIÓN EN EL PANEL:", error);
};
useEffect(() => {
  comprobarSesion();
}, []);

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
            <span>Despeñaderos</span>
          </div>
        </div>

        <div className="titulo-sistema">
          SISTEMA DE GESTIÓN ESCOLAR
        </div>

        <button
          type="button"
          className="volver-btn"
          onClick={cerrarSesion}
        >
          <LogOut size={16} />
          CERRAR SESIÓN
        </button>
      </header>

      {/* NAVEGACIÓN */}
      <nav className="navbar">
        <button
          type="button"
          onClick={() => navigate("/inicio")}
        >
          IR AL INICIO
        </button>
      </nav>

      {/* CONTENIDO */}
      <main className="profesor-contenido">
        {/* BIENVENIDA */}
        <section className="profesor-bienvenida">
          <div>
            <span className="profesor-subtitulo">
              SISTEMA DE GESTIÓN ESCOLAR
            </span>

            <h2>Panel del administrador</h2>

            <p>
              Bienvenido al sistema de PROA Despeñaderos.
              Desde acá podés organizar y administrar
              la información escolar.
            </p>
          </div>

          <div className="profesor-icono">
            <Settings />
          </div>
        </section>

        {/* OPCIONES */}
        <section className="profesor-seccion">
          <div className="profesor-seccion-titulo">
            <h2>Gestión escolar</h2>

            <p>
              Seleccioná la sección que querés administrar.
            </p>
          </div>

          <div className="profesor-tarjetas">
            <button
              type="button"
              className="profesor-tarjeta"
              onClick={() => navigate("/admin/usuarios")}
            >
              <div className="profesor-tarjeta-icono azul">
                <Users />
              </div>

              <div>
                <h3>Usuarios</h3>
                <p>Gestión de alumnos y profesores.</p>
              </div>

              <ArrowRight className="profesor-flecha" />
            </button>

            <button
              type="button"
              className="profesor-tarjeta"
              onClick={() => navigate("/admin/paicor")}
            >
              <div className="profesor-tarjeta-icono celeste">
                <BookOpen />
              </div>

              <div>
                <h3>Paicor</h3>
                <p>Gestión de la información del Paicor.</p>
              </div>

              <ArrowRight className="profesor-flecha" />
            </button>

            <button
              type="button"
              className="profesor-tarjeta profesor-destacada"
              onClick={() => navigate("/admin/calendario")}
            >
              <div className="profesor-tarjeta-icono rojo">
                <CalendarDays />
              </div>

              <div>
                <h3>Calendario</h3>
                <p>Horarios, materias y recreos.</p>
              </div>

              <ArrowRight className="profesor-flecha" />
            </button>

            <button
              type="button"
              className="profesor-tarjeta"
              onClick={() => navigate("/admin/avisos")}
            >
              <div className="profesor-tarjeta-icono oscuro">
                <Bell />
              </div>

              <div>
                <h3>Avisos</h3>
                <p>Comunicados e información escolar.</p>
              </div>

              <ArrowRight className="profesor-flecha" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default InicioAdmin;
