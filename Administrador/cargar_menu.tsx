import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import "../global.css";
import { supabase } from "../lib/supabase";

function CargarMenu() {
  const navigate = useNavigate();

  const [fecha, setFecha] = useState("");
  const [plato, setPlato] = useState("");
  const [postre, setPostre] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [errorGuardado, setErrorGuardado] = useState(false);

  async function guardarMenu(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setGuardando(true);
    setMensaje("");
    setErrorGuardado(false);

    try {
      console.log("Intentando guardar menú:", {
        fecha,
        plato,
        postre,
      });

      const { error } = await supabase
        .from("menus")
        .upsert(
          {
            fecha,
            plato: plato.trim(),
            postre: postre.trim(),
          },
          {
            onConflict: "fecha",
          }
        );

      if (error) {
        console.error("Error de Supabase:", error);

        setErrorGuardado(true);
        setMensaje(`Error al guardar: ${error.message}`);
        return;
      }

      setMensaje("¡Menú guardado correctamente!");
      setFecha("");
      setPlato("");
      setPostre("");

      console.log("Menú guardado correctamente.");
    } catch (error: unknown) {
      console.error("Error de conexión:", error);

      setErrorGuardado(true);
      setMensaje(
        error instanceof Error
          ? error.message
          : "Ocurrió un error inesperado."
      );
    } finally {
      setGuardando(false);
    }
  }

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
            <h2>Cargar menú PAICOR</h2>
            <p>
              Agregá el menú correspondiente al día
            </p>
          </div>
        </div>

        <section className="admin-card">
          <h3>Nuevo menú</h3>

          <form
            className="formulario-menu"
            onSubmit={guardarMenu}
          >
            <label htmlFor="fecha-menu">Fecha</label>

            <input
              id="fecha-menu"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />

            <label htmlFor="plato-menu">
              Plato principal
            </label>

            <input
              id="plato-menu"
              type="text"
              placeholder="Ej: Pollo con arroz y ensalada"
              value={plato}
              onChange={(e) => setPlato(e.target.value)}
              required
            />

            <label htmlFor="postre-menu">Postre</label>

            <input
              id="postre-menu"
              type="text"
              placeholder="Ej: Fruta"
              value={postre}
              onChange={(e) => setPostre(e.target.value)}
              required
            />

            <button
              className="admin-boton"
              type="submit"
              disabled={guardando}
            >
              {guardando ? "GUARDANDO..." : "GUARDAR MENÚ"}
            </button>

            {mensaje && (
              <p
                role="status"
                style={{
                  marginTop: "12px",
                  color: errorGuardado ? "#c62828" : "#18743a",
                  overflowWrap: "anywhere",
                }}
              >
                {mensaje}
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}

export default CargarMenu;