// ModalAcceso: modal de inicio de sesión del administrador.
// Se abre con el botón "Acceso" del header. Al entrar, navega a /admin.
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { obtenerMensajeError } from "../modules/api";

interface Props {
    onCerrar: () => void;
}

function ModalAcceso({ onCerrar }: Props) {
    const { iniciarSesion } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const manejarEnvio = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setCargando(true);
        try {
            await iniciarSesion(email, contrasena);
            navigate("/admin");
        } catch (err) {
            setError(obtenerMensajeError(err));
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="modal-fondo" onClick={onCerrar}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar">
                    ×
                </button>
                <h2 className="modal__titulo">Acceso</h2>
                <p className="modal__texto">Ingresá con tu cuenta de administrador.</p>

                <form className="formulario" onSubmit={manejarEnvio}>
                    <label className="etiqueta">
                        Email
                        <input
                            type="email"
                            className="entrada"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@email.com"
                            autoComplete="off"
                            autoFocus
                        />
                    </label>

                    <label className="etiqueta">
                        Contraseña
                        <input
                            type="password"
                            className="entrada"
                            value={contrasena}
                            onChange={(e) => setContrasena(e.target.value)}
                            placeholder="••••••"
                            autoComplete="new-password"
                        />
                    </label>

                    {error && <p className="error">{error}</p>}

                    <button className="boton boton--primario" type="submit" disabled={cargando}>
                        {cargando ? "Entrando…" : "Entrar"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ModalAcceso;
