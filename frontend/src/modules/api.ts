// api: instancia de Axios configurada para hablar con el backend.
import axios from "axios";

// URL base del backend. En producción se configura con la variable de entorno
// VITE_URL_BACKEND (ej. la URL del backend en AlwaysData).
export const URL_BACKEND = import.meta.env.VITE_URL_BACKEND || "http://localhost:5000";

const api = axios.create({
    baseURL: `${URL_BACKEND}/api`,
});

// Interceptor: agrega el token JWT a cada petición (para las rutas protegidas).
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Helper: extrae el mensaje de error que devuelve la API.
export function obtenerMensajeError(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const datos = error.response?.data as { mensaje?: string } | undefined;
        return datos?.mensaje ?? "Ocurrió un error inesperado.";
    }
    return "Ocurrió un error inesperado.";
}

export default api;
