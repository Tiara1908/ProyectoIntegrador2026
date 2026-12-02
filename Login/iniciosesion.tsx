
import React from "react";
import { useNavigate } from "react-router-dom";
import "../global.css";

const Login: React.FC = () => {
  const navigate = useNavigate();

  const seleccionarRol = (rol: string) => {
    navigate(`/login/${rol}`);
  };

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
            <span>Despeñaderos</span>
          </div>
        </div>

        <div className="titulo-sistema">
          SISTEMA DE GESTIÓN ESCOLAR
        </div>

        <button
          className="volver-btn"
          onClick={() => navigate("/inicio")}
        >
          <span>↩</span>
          VOLVER AL INICIO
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


      <main className="contenido">

        <section className="login-card">

          <div className="candado">
            <img
              src="/candado.jpg"
              alt="Inicio de sesión"
            />
          </div>

          <h1>Iniciar sesión</h1>

          <div className="linea"></div>

          <p className="pregunta">
            ¿Cómo deseas ingresar?
          </p>

          <p className="descripcion">
            Seleccioná tu rol para continuar.
          </p>


          <div className="roles">

            <div
              className="rol-card"
              onClick={() => seleccionarRol("alumno")}
            >
              <div className="icono-rol">
                <i className="fa-solid fa-user-graduate"></i>
              </div>

              <strong>Alumno</strong>
              <span>Acceso para estudiantes</span>
            </div>


            <div
              className="rol-card"
              onClick={() => seleccionarRol("profesor")}
            >
              <div className="icono-rol">
                <i className="fa-solid fa-chalkboard-user"></i>
              </div>

              <strong>Profesor</strong>
              <span>Acceso para docentes</span>
            </div>


            <div
              className="rol-card"
              onClick={() => seleccionarRol("administrador")}
            >
              <div className="icono-rol">
                <i className="fa-solid fa-user-gear"></i>
              </div>

              <strong>Administrador</strong>
              <span>Gestión del sistema</span>
            </div>



          </div>

        </section>

      </main>



    </div>
  );
};

export default Login;

