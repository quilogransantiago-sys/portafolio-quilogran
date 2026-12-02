// AdminPanel: panel de administración del portfolio.
// Permite editar cada sección (CRUD), subir imágenes y gestionar los CV.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { URL_BACKEND, obtenerMensajeError } from "../modules/api";
import { useAuth } from "../context/AuthContext";
import { useTema } from "../scripts/useTema";
import type { Cv } from "../modules/tipos";
import { requisitosContrasena } from "../modules/validaciones";

// Tipo de un registro genérico.
type Registro = Record<string, string | number>;

// Describe un campo editable.
interface Campo {
    nombre: string;
    etiqueta: string;
    tipo: "texto" | "area" | "numero" | "imagen";
}

// Definición de los campos de cada sección.
const SECCIONES: Record<string, Campo[]> = {
    datos: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "texto" },
        { nombre: "profesion", etiqueta: "Profesión", tipo: "texto" },
        { nombre: "bio", etiqueta: "Biografía", tipo: "area" },
        { nombre: "email", etiqueta: "Email", tipo: "texto" },
        { nombre: "foto", etiqueta: "Foto de perfil", tipo: "imagen" },
    ],
    habilidades: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "texto" },
        { nombre: "nivel", etiqueta: "Nivel (0-100)", tipo: "numero" },
        { nombre: "imagen", etiqueta: "Imagen", tipo: "imagen" },
    ],
    experiencias: [
        { nombre: "cargo", etiqueta: "Cargo", tipo: "texto" },
        { nombre: "lugar", etiqueta: "Lugar", tipo: "texto" },
        { nombre: "fecha", etiqueta: "Fecha", tipo: "texto" },
        { nombre: "descripcion", etiqueta: "Descripción", tipo: "area" },
    ],
    proyectos: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "texto" },
        { nombre: "descripcion", etiqueta: "Descripción", tipo: "area" },
        { nombre: "imagen", etiqueta: "Imagen", tipo: "imagen" },
        { nombre: "link", etiqueta: "Link", tipo: "texto" },
    ],
    logros: [
        { nombre: "titulo", etiqueta: "Título", tipo: "texto" },
        { nombre: "descripcion", etiqueta: "Descripción", tipo: "area" },
        { nombre: "fecha", etiqueta: "Fecha", tipo: "texto" },
    ],
    educacion: [
        { nombre: "institucion", etiqueta: "Institución", tipo: "texto" },
        { nombre: "titulo", etiqueta: "Título", tipo: "texto" },
        { nombre: "periodo", etiqueta: "Período", tipo: "texto" },
        { nombre: "descripcion", etiqueta: "Descripción", tipo: "area" },
        { nombre: "link", etiqueta: "Link (web de la institución)", tipo: "texto" },
    ],
    enlaces: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "texto" },
        { nombre: "url", etiqueta: "Link (URL)", tipo: "texto" },
    ],
};

// Modal genérico de confirmación (sin alert()).
function ModalConfirmar({
    titulo,
    texto,
    onCancelar,
    onConfirmar,
}: {
    titulo: string;
    texto: string;
    onCancelar: () => void;
    onConfirmar: () => void;
}) {
    return (
        <div className="modal-fondo" onClick={onCancelar}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h2 className="modal__titulo">{titulo}</h2>
                <p className="modal__texto">{texto}</p>
                <div className="modal__acciones">
                    <button className="boton boton--secundario" onClick={onCancelar}>
                        Cancelar
                    </button>
                    <button className="boton boton--peligro" onClick={onConfirmar}>
                        Eliminar
                    </button>
                </div>
            </div>
        </div>
    );
}

// Editor genérico de una sección (CRUD + subida de imagen).
function EditorSeccion({ tabla }: { tabla: string }) {
    const campos = SECCIONES[tabla];
    const [registros, setRegistros] = useState<Registro[]>([]);
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [formulario, setFormulario] = useState<Registro>({});
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");
    const [porBorrar, setPorBorrar] = useState<Registro | null>(null);

    const cargar = async () => {
        try {
            const respuesta = await api.get(`/${tabla}`);
            setRegistros(respuesta.data);
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    useEffect(() => {
        cargar();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tabla]);

    const manejarCampo = (nombre: string, valor: string | number) => {
        setFormulario((anterior) => ({ ...anterior, [nombre]: valor }));
    };

    const subirImagen = async (campo: string, archivo: File | null) => {
        if (!archivo) return;
        const datos = new FormData();
        datos.append("imagen", archivo);
        try {
            const respuesta = await api.post("/subir-imagen", datos);
            manejarCampo(campo, respuesta.data.url);
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    const guardar = async () => {
        setError("");
        setExito("");
        try {
            if (editandoId === null) {
                await api.post(`/${tabla}`, formulario);
                setExito("Creado correctamente.");
            } else {
                await api.put(`/${tabla}/${editandoId}`, formulario);
                setExito("Actualizado correctamente.");
            }
            setFormulario({});
            setEditandoId(null);
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    const editar = (registro: Registro) => {
        setEditandoId(registro.id as number);
        setFormulario({ ...registro });
    };

    const confirmarEliminar = async () => {
        if (!porBorrar) return;
        setError("");
        try {
            await api.delete(`/${tabla}/${porBorrar.id}`);
            setPorBorrar(null);
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    return (
        <div className="editor">
            <h2 className="seccion__titulo" style={{ textAlign: "left" }}>
                {tabla.charAt(0).toUpperCase() + tabla.slice(1)}
            </h2>

            <div className="tarjeta formulario mb-2">
                {campos.map((campo) => (
                    <label key={campo.nombre} className="etiqueta">
                        {campo.etiqueta}
                        {campo.tipo === "area" ? (
                            <textarea
                                className="entrada"
                                value={String(formulario[campo.nombre] ?? "")}
                                onChange={(e) => manejarCampo(campo.nombre, e.target.value)}
                            />
                        ) : campo.tipo === "numero" ? (
                            <div className="fila">
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    className="entrada-range"
                                    value={Number(formulario[campo.nombre] ?? 0)}
                                    onChange={(e) => manejarCampo(campo.nombre, Number(e.target.value))}
                                />
                                <span className="tarjeta__nivel">{Number(formulario[campo.nombre] ?? 0)}%</span>
                            </div>
                        ) : campo.tipo === "imagen" ? (
                            <div className="fila">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => subirImagen(campo.nombre, e.target.files?.[0] ?? null)}
                                />
                                {formulario[campo.nombre] && (
                                    <img
                                        className="tarjeta__imagen"
                                        style={{ width: 120, height: 80, marginBottom: 0 }}
                                        src={URL_BACKEND + String(formulario[campo.nombre])}
                                        alt="preview"
                                    />
                                )}
                            </div>
                        ) : (
                            <input
                                type="text"
                                className="entrada"
                                value={String(formulario[campo.nombre] ?? "")}
                                onChange={(e) => manejarCampo(campo.nombre, e.target.value)}
                            />
                        )}
                    </label>
                ))}

                {error && <p className="error">{error}</p>}
                {exito && <p className="exito">{exito}</p>}

                <div className="fila">
                    <button className="boton boton--primario" onClick={guardar}>
                        {editandoId === null ? "Crear" : "Guardar cambios"}
                    </button>
                    {editandoId !== null && (
                        <button
                            className="boton boton--secundario"
                            onClick={() => {
                                setEditandoId(null);
                                setFormulario({});
                            }}
                        >
                            Cancelar
                        </button>
                    )}
                </div>
            </div>

            <div className="lista">
                {registros.map((registro) => (
                    <div key={registro.id} className="usuario-item">
                        <div className="usuario-item__info" style={{ minWidth: 0 }}>
                            <span className="usuario-item__nombre">
                                {String(registro[SECCIONES[tabla][0].nombre])}
                            </span>
                        </div>
                        <div className="usuario-item__acciones">
                            <button className="boton boton--secundario" onClick={() => editar(registro)}>
                                Editar
                            </button>
                            <button className="boton boton--peligro" onClick={() => setPorBorrar(registro)}>
                                Eliminar
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {porBorrar && (
                <ModalConfirmar
                    titulo="¿Eliminar registro?"
                    texto={`¿Seguro que querés eliminar "${String(porBorrar[SECCIONES[tabla][0].nombre])}"?`}
                    onCancelar={() => setPorBorrar(null)}
                    onConfirmar={confirmarEliminar}
                />
            )}
        </div>
    );
}

// Editor de CV (versiones).
function EditorCv() {
    const [cvs, setCvs] = useState<Cv[]>([]);
    const [nombre, setNombre] = useState("");
    const [proposito, setProposito] = useState("");
    const [archivo, setArchivo] = useState<File | null>(null);
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");
    const [porBorrar, setPorBorrar] = useState<Cv | null>(null);

    const cargar = async () => {
        try {
            const respuesta = await api.get<Cv[]>("/cvs");
            setCvs(respuesta.data);
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    useEffect(() => {
        cargar();
    }, []);

    const subir = async () => {
        setError("");
        setExito("");
        if (!archivo) {
            setError("Elegí un archivo PDF.");
            return;
        }
        const datos = new FormData();
        datos.append("archivo", archivo);
        datos.append("nombre", nombre.trim() || "Currículum");
        datos.append("proposito", proposito.trim() || "General");
        try {
            await api.post("/cvs", datos);
            setExito("CV subido correctamente.");
            setArchivo(null);
            setNombre("");
            setProposito("");
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    const activar = async (id: number) => {
        setError("");
        try {
            await api.put(`/cvs/${id}/activar`);
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    const confirmarEliminar = async () => {
        if (!porBorrar) return;
        setError("");
        try {
            await api.delete(`/cvs/${porBorrar.id}`);
            setPorBorrar(null);
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    return (
        <div className="editor">
            <h2 className="seccion__titulo" style={{ textAlign: "left" }}>
                Currículum (CV)
            </h2>

            <div className="tarjeta formulario mb-2">
                <label className="etiqueta">
                    Nombre de la versión
                    <input
                        type="text"
                        className="entrada"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej. CV General"
                    />
                </label>
                <label className="etiqueta">
                    Propósito (área)
                    <input
                        type="text"
                        className="entrada"
                        value={proposito}
                        onChange={(e) => setProposito(e.target.value)}
                        placeholder="Ej. Informática, Atención al cliente, General"
                    />
                </label>
                <label className="etiqueta">
                    Archivo PDF
                    <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
                    />
                </label>

                {error && <p className="error">{error}</p>}
                {exito && <p className="exito">{exito}</p>}

                <div className="fila">
                    <button className="boton boton--primario" onClick={subir}>
                        Subir CV
                    </button>
                </div>
            </div>

            <div className="lista">
                {cvs.map((cv) => (
                    <div key={cv.id} className="usuario-item">
                        <div className="usuario-item__info" style={{ minWidth: 0 }}>
                            <span className="usuario-item__nombre">{cv.nombre}</span>
                            <span className="detalle__campo">
                                {cv.proposito || "General"} · {new Date(cv.fecha_subida).toLocaleDateString("es-AR")}
                                {cv.activo === 1 && " · Versión activa"}
                            </span>
                        </div>
                        <div className="usuario-item__acciones">
                            {cv.activo !== 1 && (
                                <button className="boton boton--secundario" onClick={() => activar(cv.id)}>
                                    Activar
                                </button>
                            )}
                            <button className="boton boton--peligro" onClick={() => setPorBorrar(cv)}>
                                Eliminar
                            </button>
                        </div>
                    </div>
                ))}
                {cvs.length === 0 && <p className="estado">Todavía no hay CV cargados.</p>}
            </div>

            {porBorrar && (
                <ModalConfirmar
                    titulo="¿Eliminar CV?"
                    texto={`¿Seguro que querés eliminar "${porBorrar.nombre}"?`}
                    onCancelar={() => setPorBorrar(null)}
                    onConfirmar={confirmarEliminar}
                />
            )}
        </div>
    );
}

function IconoHamburguesa() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
        </svg>
    );
}

function IconoCerrar() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}

function IconoCandadoAbierto() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
        </svg>
    );
}

// Editor de cuentas de administrador (crear con requisitos + eliminar con confirmación).
function EditorAdmins() {
    const [admins, setAdmins] = useState<{ id: number; email: string }[]>([]);
    const [email, setEmail] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [confirmacion, setConfirmacion] = useState("");
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");
    const [porBorrar, setPorBorrar] = useState<{ id: number; email: string } | null>(null);

    const requisitos = requisitosContrasena(contrasena);
    const cumpleTodos = requisitos.every((r) => r.cumple);
    const coinciden = contrasena !== "" && contrasena === confirmacion;

    const cargar = async () => {
        try {
            const respuesta = await api.get<{ id: number; email: string }[]>("/admin");
            setAdmins(respuesta.data);
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    useEffect(() => {
        cargar();
    }, []);

    const crear = async () => {
        setError("");
        setExito("");
        if (!email) {
            setError("Escribí un email.");
            return;
        }
        if (!cumpleTodos) {
            setError("La contraseña no cumple todos los requisitos.");
            return;
        }
        if (!coinciden) {
            setError("Las contraseñas no coinciden.");
            return;
        }
        try {
            await api.post("/admin", { email, contrasena });
            setExito("Administrador creado.");
            setEmail("");
            setContrasena("");
            setConfirmacion("");
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    const confirmarEliminar = async () => {
        if (!porBorrar) return;
        setError("");
        try {
            await api.delete(`/admin/${porBorrar.id}`);
            setPorBorrar(null);
            cargar();
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    return (
        <div className="editor">
            <h2 className="seccion__titulo" style={{ textAlign: "left" }}>
                Cuentas de administrador
            </h2>

            <div className="tarjeta formulario mb-2">
                <label className="etiqueta">
                    Email
                    <input
                        type="email"
                        className="entrada"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nuevo@admin.com"
                        autoComplete="off"
                    />
                </label>
                <label className="etiqueta">
                    Contraseña
                    <input
                        type="password"
                        className="entrada"
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                        autoComplete="new-password"
                    />
                </label>

                {/* Requisitos de contraseña: se muestran todos juntos. */}
                <ul className="requisitos">
                    {requisitos.map((r) => (
                        <li key={r.texto} className={r.cumple ? "requisito--cumple" : "requisito--falta"}>
                            {r.cumple ? "✓" : "✗"} {r.texto}
                        </li>
                    ))}
                </ul>

                <label className="etiqueta">
                    Repetir contraseña
                    <input
                        type="password"
                        className="entrada"
                        value={confirmacion}
                        onChange={(e) => setConfirmacion(e.target.value)}
                        autoComplete="new-password"
                    />
                </label>

                {error && <p className="error">{error}</p>}
                {exito && <p className="exito">{exito}</p>}

                <div className="fila">
                    <button className="boton boton--primario" onClick={crear}>
                        Crear admin
                    </button>
                </div>
            </div>

            <div className="lista">
                {admins.map((a) => (
                    <div key={a.id} className="usuario-item">
                        <span className="usuario-item__nombre">{a.email}</span>
                        <div className="usuario-item__acciones">
                            <button className="boton boton--peligro" onClick={() => setPorBorrar(a)}>
                                Eliminar
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {porBorrar && (
                <ModalConfirmar
                    titulo="¿Eliminar administrador?"
                    texto={`¿Seguro que querés eliminar a "${porBorrar.email}"?`}
                    onCancelar={() => setPorBorrar(null)}
                    onConfirmar={confirmarEliminar}
                />
            )}
        </div>
    );
}

// Editor de datos personales (un solo registro: se edita directo, sin lista).
function EditorDatos() {
    const [formulario, setFormulario] = useState<Registro>({});
    const [existe, setExiste] = useState(false);
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");
    const [subiendo, setSubiendo] = useState(false);

    useEffect(() => {
        const cargar = async () => {
            try {
                const respuesta = await api.get<Registro[]>("/datos");
                if (respuesta.data.length > 0) {
                    setFormulario(respuesta.data[0]);
                    setExiste(true);
                }
            } catch (err) {
                setError(obtenerMensajeError(err));
            }
        };
        cargar();
    }, []);

    const manejarCampo = (nombre: string, valor: string | number) => {
        setFormulario((anterior) => ({ ...anterior, [nombre]: valor }));
    };

    const subirFoto = async (archivo: File | null) => {
        if (!archivo) return;
        setSubiendo(true);
        setError("");
        try {
            const datos = new FormData();
            datos.append("imagen", archivo);
            const respuesta = await api.post("/subir-imagen", datos);
            manejarCampo("foto", respuesta.data.url);
        } catch (err) {
            setError(obtenerMensajeError(err));
        } finally {
            setSubiendo(false);
        }
    };

    const quitarFoto = () => manejarCampo("foto", "");

    const guardar = async () => {
        setError("");
        setExito("");
        try {
            if (existe) {
                await api.put(`/datos/${formulario.id}`, formulario);
            } else {
                await api.post("/datos", formulario);
                setExiste(true);
            }
            setExito("Guardado correctamente.");
        } catch (err) {
            setError(obtenerMensajeError(err));
        }
    };

    return (
        <div className="editor">
            <h2 className="seccion__titulo" style={{ textAlign: "left" }}>
                Datos personales
            </h2>

            <div className="tarjeta formulario mb-2">
                <label className="etiqueta">
                    Nombre
                    <input type="text" className="entrada" value={String(formulario.nombre ?? "")} onChange={(e) => manejarCampo("nombre", e.target.value)} />
                </label>
                <label className="etiqueta">
                    Profesión
                    <input type="text" className="entrada" value={String(formulario.profesion ?? "")} onChange={(e) => manejarCampo("profesion", e.target.value)} />
                </label>
                <label className="etiqueta">
                    Biografía
                    <textarea className="entrada" value={String(formulario.bio ?? "")} onChange={(e) => manejarCampo("bio", e.target.value)} />
                </label>
                <label className="etiqueta">
                    Email
                    <input type="email" className="entrada" value={String(formulario.email ?? "")} onChange={(e) => manejarCampo("email", e.target.value)} />
                </label>

                <div className="etiqueta">
                    Foto de perfil
                    {formulario.foto ? (
                        <div className="fila">
                            <img className="foto-perfil" src={URL_BACKEND + String(formulario.foto)} alt="Foto de perfil" />
                            <button className="boton boton--secundario" type="button" onClick={quitarFoto}>
                                Eliminar foto
                            </button>
                        </div>
                    ) : null}
                    <input type="file" accept="image/*" onChange={(e) => subirFoto(e.target.files?.[0] ?? null)} />
                    {subiendo && <span className="detalle__campo">Subiendo…</span>}
                </div>

                {error && <p className="error">{error}</p>}
                {exito && <p className="exito">{exito}</p>}

                <div className="fila">
                    <button className="boton boton--primario" onClick={guardar}>
                        Guardar cambios
                    </button>
                </div>
            </div>
        </div>
    );
}

function AdminPanel() {
    const { cerrarSesion } = useAuth();
    const { tema, alternarTema } = useTema();
    const [pestanaActiva, setPestanaActiva] = useState("datos");
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [modalEstado, setModalEstado] = useState(false);

    const pestanas = [
        { clave: "datos", etiqueta: "Datos personales" },
        { clave: "habilidades", etiqueta: "Habilidades" },
        { clave: "experiencias", etiqueta: "Experiencias" },
        { clave: "educacion", etiqueta: "Educación" },
        { clave: "proyectos", etiqueta: "Proyectos" },
        { clave: "logros", etiqueta: "Logros" },
        { clave: "enlaces", etiqueta: "Enlaces" },
        { clave: "cv", etiqueta: "CV" },
        { clave: "admins", etiqueta: "Admins" },
    ];

    return (
        <>
            <header className="header">
                <div className="header__izq">
                    <button
                        className="hamburguesa"
                        onClick={() => setMenuAbierto((v) => !v)}
                        aria-label="Abrir menú"
                    >
                        {menuAbierto ? <IconoCerrar /> : <IconoHamburguesa />}
                    </button>
                </div>

                <div className="header__nombre">Panel de administración</div>

                <div className="header__der">
                    <button className="boton boton--acceso-concedido" onClick={() => setModalEstado(true)}>
                        <IconoCandadoAbierto /> Acceso
                    </button>
                    <button className="boton-tema" onClick={alternarTema} aria-label="Cambiar tema">
                        {tema === "claro" ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>
                        )}
                    </button>
                </div>
            </header>

            {menuAbierto && (
                <nav className="menu-movil">
                    {pestanas.map((pestana) => (
                        <button
                            key={pestana.clave}
                            className="menu-movil__enlace"
                            onClick={() => {
                                setPestanaActiva(pestana.clave);
                                setMenuAbierto(false);
                            }}
                        >
                            {pestana.etiqueta}
                        </button>
                    ))}
                </nav>
            )}

            {modalEstado && (
                <div className="modal-fondo" onClick={() => setModalEstado(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <button className="modal__cerrar" onClick={() => setModalEstado(false)} aria-label="Cerrar">
                            ×
                        </button>
                        <h2 className="modal__titulo">Acceso concedido</h2>
                        <p className="modal__texto">Ya iniciaste sesión.</p>
                        <div className="modal__acciones">
                            <button
                                className="boton boton--secundario"
                                onClick={() => {
                                    cerrarSesion();
                                    setModalEstado(false);
                                }}
                            >
                                Cerrar sesión
                            </button>
                            <Link className="boton boton--primario" to="/">
                                Ir al portfolio
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <div className="panel">
                <div className="panel__tabs">
                    {pestanas.map((pestana) => (
                        <button
                            key={pestana.clave}
                            className={
                                pestanaActiva === pestana.clave
                                    ? "panel__tab panel__tab--activo"
                                    : "panel__tab"
                            }
                            onClick={() => setPestanaActiva(pestana.clave)}
                        >
                            {pestana.etiqueta}
                        </button>
                    ))}
                </div>

                {pestanaActiva === "datos" ? (
                    <EditorDatos />
                ) : pestanaActiva === "cv" ? (
                    <EditorCv />
                ) : pestanaActiva === "admins" ? (
                    <EditorAdmins />
                ) : (
                    <EditorSeccion tabla={pestanaActiva} />
                )}
            </div>
        </>
    );
}

export default AdminPanel;
