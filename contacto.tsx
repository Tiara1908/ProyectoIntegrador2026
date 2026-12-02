
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { supabase } from "./lib/supabase";
import "./global.css";

const Contacto: React.FC = () => {
  const navigate = useNavigate();

  const [enviando, setEnviando] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");

  const enviarConsulta = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (enviando) return;

    setEnviando(true);
    setMensajeEstado("");
    setTipoMensaje("");

    const formulario = e.currentTarget;
    const datos = new FormData(formulario);

    const nombre = String(datos.get("nombre") || "").trim();
    const email = String(datos.get("correo") || "").trim();
    const mensaje = String(datos.get("mensaje") || "").trim();

    if (!nombre || !email || !mensaje) {
      setMensajeEstado("Completá todos los campos.");
      setTipoMensaje("error");
      setEnviando(false);
      return;
    }

    try {
      const { error } = await supabase
        .from("consultas")
        .insert([
          {
            nombre: nombre,
            email: email,
            mensaje: mensaje
          }
        ]);

      if (error) {
        console.error("Error al guardar consulta:", error);
        throw error;
      }

      setMensajeEstado("¡Consulta enviada correctamente!");
      setTipoMensaje("exito");

      formulario.reset();

    } catch (error) {
      console.error("Error:", error);

      setMensajeEstado(
        "No se pudo enviar la consulta. Intentá nuevamente."
      );

      setTipoMensaje("error");

    } finally {
      setEnviando(false);
    }
  };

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
          className="volver-btn"
          onClick={() => navigate("/inicio")}
        >
          <span>↩</span>
          VOLVER AL INICIO
        </button>

      </header>


      {/* NAVBAR */}

      <nav className="navbar">

        <button onClick={() => navigate("/inicio")}>
          INICIO
        </button>

        <button
          className="activo"
          onClick={() => navigate("/contacto")}
        >
          CONTACTO
        </button>

      </nav>


      {/* CONTACTO */}

      <section className="contacto">

        <div className="contenedor-contacto">


          {/* LADO IZQUIERDO */}

          <div className="info-contacto">

            <div className="logo-contacto">

              <img
                src="/logop.jpg"
                alt="Logo PROA"
              />

            </div>

            <h2>
              PROA Despeñaderos
            </h2>

            <p>
              ¿Tenés alguna consulta?
              Comunicate con nosotros a través
              de los siguientes medios o completá
              el formulario.
            </p>

            <div className="dato">
              <span>📍</span>
              <span>
                Calle Argentina, Despeñaderos,
                Córdoba.
              </span>
            </div>

            <div className="dato">
              <span>☎️</span>
              <span>
                (54) 4921000
              </span>
            </div>

            <div className="dato">
              <span>📷</span>
              <span>
                proadespenaderos
              </span>
            </div>

            <div className="dato">
              <span>🕒</span>
              <span>
                Lunes a Viernes
                <br />
                08:00 a 17:00 hs
              </span>
            </div>

          </div>


          {/* FORMULARIO */}

          <div className="formulario">

            <h2>
              Contacto
            </h2>

            <p>
              Completá el formulario y
              responderemos a la brevedad.
            </p>

            <form
              id="formContacto"
              onSubmit={enviarConsulta}
            >

              {/* NOMBRE */}

              <div className="grupo">

                <label htmlFor="nombre">
                  Nombre
                </label>

                <input
                  id="nombre"
                  type="text"
                  name="nombre"
                  placeholder="Ingrese su nombre"
                  required
                />

              </div>


              {/* CORREO */}

              <div className="grupo">

                <label htmlFor="correo">
                  Correo electrónico
                </label>

                <input
                  id="correo"
                  type="email"
                  name="correo"
                  placeholder="Ingrese su correo"
                  required
                />

              </div>


              {/* CONSULTA */}

              <div className="grupo">

                <label htmlFor="mensaje">
                  Consulta
                </label>

                <textarea
                  id="mensaje"
                  name="mensaje"
                  placeholder="Escriba su consulta"
                  required
                />

              </div>


              {/* ESTADO DEL ENVÍO */}

              {mensajeEstado && (
                <p
                  role="status"
                  style={{
                    color: tipoMensaje === "exito" ? "#16803c" : "#c62828",
                    fontWeight: "600",
                    marginBottom: "12px"
                  }}
                >
                  {mensajeEstado}
                </p>
              )}


              {/* BOTÓN */}

              <button
                type="submit"
                className="btn-contacto"
                disabled={enviando}
              >
                {enviando ? "Enviando..." : "Enviar Consulta"}
              </button>

            </form>

          </div>

        </div>

      </section>

    </div>
  );
};

export default Contacto;
