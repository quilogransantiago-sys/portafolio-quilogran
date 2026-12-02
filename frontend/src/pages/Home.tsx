// Home: página pública del portfolio (una sola página con secciones).
// Renderiza los datos desde la API con estados de carga, vacío y error.
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import api, { URL_BACKEND } from "../modules/api";
import { useAuth } from "../context/AuthContext";
import { useTema } from "../scripts/useTema";
import ModalAcceso from "../components/ModalAcceso";
import type {
    DatosPersonales,
    Habilidad,
    Experiencia,
    Proyecto,
    Logro,
    Cv,
    Enlace,
    Educacion,
} from "../modules/tipos";

// Sección que se anima al aparecer en pantalla.
function SeccionAnimada({ id, children }: { id: string; children: ReactNode }) {
    return (
        <motion.section
            id={id}
            className="seccion"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: "easeOut" }}
        >
            {children}
        </motion.section>
    );
}

// Iconos SVG (sin emojis decorativos).
function IconoSol() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
    );
}

function IconoLuna() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
    );
}

function IconoAcceso() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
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

function IconoOjo() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

function IconoDescarga() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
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

function Home() {
    const { autenticado, cerrarSesion } = useAuth();
    const { tema, alternarTema } = useTema();

    const [datos, setDatos] = useState<DatosPersonales | null>(null);
    const [habilidades, setHabilidades] = useState<Habilidad[]>([]);
    const [experiencias, setExperiencias] = useState<Experiencia[]>([]);
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [logros, setLogros] = useState<Logro[]>([]);
    const [cvs, setCvs] = useState<Cv[]>([]);
    const [redes, setRedes] = useState<Enlace[]>([]);
    const [educacion, setEducacion] = useState<Educacion[]>([]);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [modalAcceso, setModalAcceso] = useState(false);
    const [cvParaVer, setCvParaVer] = useState<Cv | null>(null);
    const [scrolled, setScrolled] = useState(false);
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [modalEstado, setModalEstado] = useState(false);

    useEffect(() => {
        const cargar = async () => {
            try {
                const [d, h, e, ed, p, l, c, en] = await Promise.all([
                    api.get("/datos"),
                    api.get("/habilidades"),
                    api.get("/experiencias"),
                    api.get("/educacion"),
                    api.get("/proyectos"),
                    api.get("/logros"),
                    api.get("/cvs"),
                    api.get("/enlaces"),
                ]);
                setDatos(d.data[0] ?? null);
                setHabilidades(h.data);
                setExperiencias(e.data);
                setEducacion(ed.data);
                setProyectos(p.data);
                setLogros(l.data);
                setCvs(c.data);
                setRedes(en.data);
            } catch (err) {
                console.error("Error al cargar el portfolio:", err);
                setError("No se pudo cargar el portfolio. Verificá la conexión con el servidor.");
            } finally {
                setCargando(false);
            }
        };
        cargar();
    }, []);

    // Detecta el scroll para mostrar el nombre en el header al bajar.
    useEffect(() => {
        const manejarScroll = () => setScrolled(window.scrollY > 150);
        window.addEventListener("scroll", manejarScroll, { passive: true });
        manejarScroll();
        return () => window.removeEventListener("scroll", manejarScroll);
    }, []);

    const enlaces = [
        { href: "#sobre-mi", texto: "Sobre mí" },
        { href: "#habilidades", texto: "Habilidades" },
        { href: "#experiencias", texto: "Experiencias" },
        { href: "#educacion", texto: "Educación" },
        { href: "#proyectos", texto: "Proyectos" },
        { href: "#logros", texto: "Logros" },
        { href: "#contacto", texto: "Contacto" },
    ];

    // Agrupa los CV por propósito para mostrarlos ordenados por área.
    const gruposCv = cvs.reduce<Record<string, Cv[]>>((acc, cv) => {
        const p = cv.proposito || "General";
        if (!acc[p]) acc[p] = [];
        acc[p].push(cv);
        return acc;
    }, {});
    const listaGruposCv = Object.entries(gruposCv);

    if (cargando) {
        return (
            <div className="estado" style={{ minHeight: "70vh", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div className="spinner" />
                Cargando portfolio…
            </div>
        );
    }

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
                    <nav className="header__nav">
                        {enlaces.map((e) => (
                            <a key={e.href} className="header__enlace" href={e.href}>
                                {e.texto}
                            </a>
                        ))}
                    </nav>
                </div>

                <motion.div
                    className="header__nombre"
                    initial={false}
                    animate={{ opacity: scrolled ? 1 : 0, y: scrolled ? 0 : -8 }}
                    transition={{ duration: 0.25 }}
                >
                    {datos?.nombre || "Portfolio"}
                </motion.div>

                <div className="header__der">
                    {autenticado ? (
                        <button className="boton boton--acceso-concedido" onClick={() => setModalEstado(true)}>
                            <IconoCandadoAbierto /> Acceso
                        </button>
                    ) : (
                        <button className="boton boton--acceso-denegado" onClick={() => setModalAcceso(true)}>
                            <IconoAcceso /> Acceso
                        </button>
                    )}
                    <button className="boton-tema" onClick={alternarTema} aria-label="Cambiar tema">
                        {tema === "claro" ? <IconoLuna /> : <IconoSol />}
                    </button>
                </div>
            </header>

            {menuAbierto && (
                <nav className="menu-movil">
                    {enlaces.map((e) => (
                        <a
                            key={e.href}
                            className="menu-movil__enlace"
                            href={e.href}
                            onClick={() => setMenuAbierto(false)}
                        >
                            {e.texto}
                        </a>
                    ))}
                </nav>
            )}

            {error && (
                <div className="estado">
                    <p className="error">{error}</p>
                </div>
            )}

            <SeccionAnimada id="inicio">
                <div className="hero">
                    {datos?.foto && (
                        <img className="hero__foto" src={URL_BACKEND + datos.foto} alt={datos.nombre} />
                    )}
                    <h1 className="hero__nombre">{datos?.nombre || "Tu nombre"}</h1>
                    <p className="hero__profesion">{datos?.profesion || "Tu profesión"}</p>
                    {datos?.bio && <p className="hero__bio">{datos.bio}</p>}
                    <div className="hero__acciones">
                        <a className="boton boton--primario" href="#proyectos">Ver proyectos</a>
                        <a className="boton boton--secundario" href="#contacto">Contacto</a>
                    </div>
                </div>
            </SeccionAnimada>

            <SeccionAnimada id="sobre-mi">
                <h2 className="seccion__titulo">Sobre mí</h2>
                <p className="seccion__subtitulo">{datos?.bio || "Todavía no hay biografía."}</p>
            </SeccionAnimada>

            <SeccionAnimada id="habilidades">
                <h2 className="seccion__titulo">Habilidades</h2>
                {habilidades.length === 0 ? (
                    <p className="estado">Todavía no hay habilidades cargadas.</p>
                ) : (
                    <div className="grilla">
                        {habilidades.map((h) => (
                            <motion.div key={h.id} className="tarjeta" whileHover={{ scale: 1.03 }}>
                                <h3 className="tarjeta__titulo">{h.nombre}</h3>
                                <div className="barra">
                                    <div className="barra__relleno" style={{ width: `${h.nivel}%` }} />
                                </div>
                                <span className="tarjeta__nivel">{h.nivel}%</span>
                            </motion.div>
                        ))}
                    </div>
                )}
            </SeccionAnimada>

            <SeccionAnimada id="experiencias">
                <h2 className="seccion__titulo">Experiencias</h2>
                {experiencias.length === 0 ? (
                    <p className="estado">Todavía no hay experiencias cargadas.</p>
                ) : (
                    <div className="timeline">
                        {experiencias.map((e) => (
                            <div key={e.id} className="timeline__item">
                                <h3 className="timeline__cargo">{e.cargo}</h3>
                                <p className="timeline__lugar">{e.lugar}</p>
                                {e.fecha && <span className="timeline__fecha">{e.fecha}</span>}
                                {e.descripcion && <p className="timeline__descripcion">{e.descripcion}</p>}
                            </div>
                        ))}
                    </div>
                )}
            </SeccionAnimada>

            <SeccionAnimada id="educacion">
                <h2 className="seccion__titulo">Educación</h2>
                {educacion.length === 0 ? (
                    <p className="estado">Todavía no hay formación cargada.</p>
                ) : (
                    <div className="grilla">
                        {educacion.map((ed) => (
                            <motion.div key={ed.id} className="tarjeta" whileHover={{ scale: 1.03 }}>
                                <h3 className="tarjeta__titulo">{ed.institucion}</h3>
                                {ed.titulo && <span className="tarjeta__subtitulo">{ed.titulo}</span>}
                                {ed.periodo && <span className="timeline__fecha">{ed.periodo}</span>}
                                {ed.descripcion && <p className="tarjeta__texto">{ed.descripcion}</p>}
                                {ed.link && (
                                    <a className="tarjeta__enlace" href={ed.link} target="_blank" rel="noreferrer">
                                        Ver institución →
                                    </a>
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            </SeccionAnimada>

            <SeccionAnimada id="proyectos">
                <h2 className="seccion__titulo">Proyectos</h2>
                {proyectos.length === 0 ? (
                    <p className="estado">Todavía no hay proyectos cargados.</p>
                ) : (
                    <div className="grilla">
                        {proyectos.map((p) => (
                            <motion.div key={p.id} className="tarjeta" whileHover={{ scale: 1.03 }}>
                                {p.imagen && (
                                    <img className="tarjeta__imagen" src={URL_BACKEND + p.imagen} alt={p.nombre} />
                                )}
                                <h3 className="tarjeta__titulo">{p.nombre}</h3>
                                <p className="tarjeta__texto">{p.descripcion}</p>
                                {p.link && (
                                    <a className="tarjeta__enlace" href={p.link} target="_blank" rel="noreferrer">
                                        Ver proyecto →
                                    </a>
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            </SeccionAnimada>

            <SeccionAnimada id="logros">
                <h2 className="seccion__titulo">Logros</h2>
                {logros.length === 0 ? (
                    <p className="estado">Todavía no hay logros cargados.</p>
                ) : (
                    <div className="grilla">
                        {logros.map((l) => (
                            <motion.div key={l.id} className="tarjeta" whileHover={{ scale: 1.03 }}>
                                <h3 className="tarjeta__titulo">{l.titulo}</h3>
                                {l.fecha && <span className="tarjeta__subtitulo">{l.fecha}</span>}
                                <p className="tarjeta__texto">{l.descripcion}</p>
                            </motion.div>
                        ))}
                    </div>
                )}
            </SeccionAnimada>

            {cvs.length > 0 && (
                <SeccionAnimada id="curriculum">
                    <h2 className="seccion__titulo">Currículum</h2>
                    <p className="seccion__subtitulo">Mirá o descargá mis CV según el área.</p>
                    <div className="cv__lista">
                        {listaGruposCv.map(([proposito, items]) => (
                            <div key={proposito}>
                                <h3 className="cv__grupo-titulo">{proposito}</h3>
                                {items.map((cv) => (
                                    <div key={cv.id} className={`cv__item${cv.activo === 1 ? " cv__item--activo" : ""}`}>
                                        <div className="cv__item-info">
                                            <div className="cv__item-cabecera">
                                                <h4 className="tarjeta__titulo">{cv.nombre}</h4>
                                                {cv.activo === 1 && <span className="cv__badge">Versión activa</span>}
                                            </div>
                                            <span className="tarjeta__subtitulo">
                                                Actualizado el {new Date(cv.fecha_subida).toLocaleDateString("es-AR")}
                                            </span>
                                        </div>
                                        <div className="cv__item-acciones">
                                            <button className="boton boton--secundario" onClick={() => setCvParaVer(cv)}>
                                                <IconoOjo /> Ver
                                            </button>
                                            <a
                                                className="boton boton--primario"
                                                href={URL_BACKEND + cv.archivo}
                                                target="_blank"
                                                rel="noreferrer"
                                                download
                                            >
                                                <IconoDescarga /> Descargar
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </SeccionAnimada>
            )}

            <SeccionAnimada id="contacto">
                <h2 className="seccion__titulo">Contacto</h2>
                <p className="seccion__subtitulo">¿Tenés un proyecto o una propuesta? Escribime.</p>
                <div className="contacto">
                    {datos?.email && (
                        <a className="contacto__item" href={`mailto:${datos.email}`}>{datos.email}</a>
                    )}
                    {redes.map((e) => (
                        <a key={e.id} className="contacto__item" href={e.url} target="_blank" rel="noreferrer">
                            {e.nombre}
                        </a>
                    ))}
                </div>
            </SeccionAnimada>

            <footer className="pie">
                © {new Date().getFullYear()} {datos?.nombre || "Portfolio"}. Hecho con React.
            </footer>

            {modalAcceso && <ModalAcceso onCerrar={() => setModalAcceso(false)} />}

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
                            <Link className="boton boton--primario" to="/admin">
                                Entrar al panel
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {cvParaVer && (
                <div className="modal-fondo" onClick={() => setCvParaVer(null)}>
                    <div className="modal modal--ancho" onClick={(e) => e.stopPropagation()}>
                        <button className="modal__cerrar" onClick={() => setCvParaVer(null)} aria-label="Cerrar">
                            ×
                        </button>
                        <h2 className="modal__titulo">{cvParaVer.nombre}</h2>
                        <iframe
                            className="cv-preview"
                            src={URL_BACKEND + cvParaVer.archivo}
                            title="Vista previa del CV"
                        />
                    </div>
                </div>
            )}
        </>
    );
}

export default Home;
