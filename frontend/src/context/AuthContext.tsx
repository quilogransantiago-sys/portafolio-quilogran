// AuthContext: contexto de autenticación del administrador.
// Propósito: guardar si el admin está autenticado y exponer iniciarSesion/cerrarSesion.
// No se guarda ni se muestra el email del admin (todo anónimo).
import { createContext, useContext, useState, type ReactNode } from "react";
import api from "../modules/api";

interface ContextoAuth {
    autenticado: boolean;
    iniciarSesion: (email: string, contrasena: string) => Promise<void>;
    cerrarSesion: () => void;
}

const AuthContext = createContext<ContextoAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    // Se inicializa de forma síncrona desde localStorage para que la ruta
    // "/admin" no redirija al login antes de cargar la sesión.
    const [autenticado, setAutenticado] = useState<boolean>(() => {
        return Boolean(localStorage.getItem("token"));
    });

    // Inicia sesión del admin: guarda solo el token (sin exponer el email).
    const iniciarSesion = async (email: string, contrasena: string) => {
        const respuesta = await api.post("/auth/login", { email, contrasena });
        const { token } = respuesta.data;
        localStorage.setItem("token", token);
        setAutenticado(true);
    };

    // Cierra sesión: limpia localStorage y el estado.
    const cerrarSesion = () => {
        localStorage.removeItem("token");
        setAutenticado(false);
    };

    return (
        <AuthContext.Provider value={{ autenticado, iniciarSesion, cerrarSesion }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): ContextoAuth {
    const contexto = useContext(AuthContext);
    if (!contexto) {
        throw new Error("useAuth debe usarse dentro de un AuthProvider.");
    }
    return contexto;
}
