import { useNavigate } from "react-router-dom";
import "../global.css";

function Paicor() {
  const navigate = useNavigate();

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

      <main className="admin-contenido">

        <div className="admin-titulo">
          <div className="admin-icono">🍽</div>

          <div>
            <h2>Menú PAICOR</h2>
            <p>Administración del menú escolar</p>
          </div>
        </div>

        <section className="admin-card">
          <h3>Menú de la semana</h3>

          <button
            className="admin-boton"
            onClick={() => navigate("/admin/paicor/cargar-menu")}
          >
            + AGREGAR MENÚ
          </button>

          
        </section>

      </main>
    </div>
  );
}

export default Paicor;