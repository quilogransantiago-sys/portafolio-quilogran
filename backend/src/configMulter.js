// configMulter: configuración de Multer para subir imágenes y PDFs (CV).
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Carpeta raíz de subidas (coincide con la que sirve server.js en /uploads).
const uploadsDir = path.join(__dirname, "..", "uploads");
const cvsDir = path.join(uploadsDir, "cvs");

// Crea las carpetas si no existen.
for (const dir of [uploadsDir, cvsDir]) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

// Genera un nombre único para cada archivo.
function generarNombre(file, prefijo) {
    const ext = path.extname(file.originalname);
    return `${prefijo}-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
}

// Imágenes (foto de perfil, proyectos, habilidades).
export const subir = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadsDir),
        filename: (req, file, cb) => cb(null, generarNombre(file, "img")),
    }),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (req, file, cb) => {
        const permitidos = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        if (permitidos.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Formato de imagen no válido."));
        }
    },
});

// PDFs (CV).
export const subirCv = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, cvsDir),
        filename: (req, file, cb) => cb(null, generarNombre(file, "cv")),
    }),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") {
            cb(null, true);
        } else {
            cb(new Error("Solo se permiten archivos PDF."));
        }
    },
});
