import "./global.css";
import { useNavigate } from "react-router-dom";
function App() {
    const navigate = useNavigate();
  return (
    <div className="page">

      {/* HEADER */}
      <header className="header">
        <div className="logo-container">
          <div className="logo-circle">
  <img src="/logop.jpg" alt="Logo PROA Despeñaderos" />
</div>

          <div className="logo-text">
            <strong>PROA</strong>
            <span>Despeñaderos</span>
          </div>
        </div>

        <h1 className="system-title">
          SISTEMA DE GESTIÓN ESCOLAR
        </h1>

        <button
  className="login-button"
  onClick={() => navigate("/login")}
>
  <span>👤</span>
  INICIAR SESIÓN
</button>
      </header>


      {/* BARRA DE NAVEGACIÓN */}
      <nav className="navbar">

        <button onClick={() => navigate("/inicio")}>
          INICIO
        </button>

        <button onClick={() => navigate("/contacto")}>
          CONTACTO
        </button>

      </nav>



      {/* CONTENIDO PRINCIPAL */}
      <main id="inicio" className="main-content">

        <section className="hero">

          <div className="hero-content">

            <h2>PROA DESPEÑADEROS</h2>

            <p>
              Una institución que forma estudiantes
              preparados para el futuro mediante
              la innovación, la tecnología y el
              aprendizaje basado en proyectos.
            </p>

            <button className="more-button" onClick={() => navigate("/login")}>
              CONOCÉ MÁS
            </button>

          </div>


          <div className="hero-image-container">

            <img
              src="/proa.png"
              alt="PROA Despeñaderos"
              className="hero-image"
            />

          </div>

        </section>

      </main>


      {/* FOOTER */}
      <footer id="contacto" className="footer">

        <div className="contact-info">

          <span>
            📍 Calle Argentina, Despeñaderos, Córdoba
          </span>

          <a
            href="https://maps.app.goo.gl/bMcNHx6Y1Bo8zfSd7"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver en Google Maps
          </a>

          <span>
            📞 (54) 4921000
          </span>


          <span>
            ✉ proa@despenaderos.edu.ar
          </span>

        </div>

        <div className="copyright">
          © 2025 PROA Despeñaderos - Todos los derechos reservados.
        </div>

      </footer>

    </div>
  );
}

export default App;