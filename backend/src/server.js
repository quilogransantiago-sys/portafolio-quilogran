// server: punto de entrada de la API del portfolio.
import express from "express";
import cors from "cors";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import cvsRoutes from "./routes/cvsRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import portfolioRoutes from "./routes/portfolioRoutes.js";

const app = express();

// Carpeta donde se guardan las imágenes y los CV subidos.
// (Coincide con la carpeta que usa configMulter.js).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// CORS: en producción se restringe al origen del frontend (variable FRONTEND_URL).
const origenes = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((s) => s.trim())
    : "*";

app.use(cors({ origin: origenes }));
app.use(express.json());

// Sirve las imágenes y PDFs subidos (ej. http://localhost:5000/uploads/...).
app.use("/uploads", express.static(uploadsDir));

// Rutas. Las de CV y admin van antes que el CRUD genérico para no chocar.
app.use("/api/auth", authRoutes);
app.use("/api/cvs", cvsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", portfolioRoutes);

// Ruta de prueba.
app.get("/", (req, res) => {
    res.json({ mensaje: "API del portfolio (R4)." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
