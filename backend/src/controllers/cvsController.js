// cvsController: gestión de las versiones del CV (subir, listar, activar, eliminar).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "../database.js";
import { sanitizarTexto } from "../utilidades/sanitizar.js";
import { subirCv } from "../configMulter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// GET /api/cvs -> lista todas las versiones (la activa primero).
export async function listar(req, res) {
    try {
        const [filas] = await pool.query(
            "SELECT id, nombre, proposito, archivo, fecha_subida, activo FROM cvs ORDER BY activo DESC, id DESC"
        );
        res.json(filas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al listar los CV." });
    }
}

// POST /api/cvs -> sube una versión nueva (PDF) y la deja como activa.
export async function subir(req, res) {
    subirCv.single("archivo")(req, res, async (error) => {
        if (error) {
            return res.status(400).json({ mensaje: error.message });
        }
        if (!req.file) {
            return res.status(400).json({ mensaje: "No se subió ningún archivo." });
        }

        const nombre = sanitizarTexto(req.body.nombre) || "Currículum";
        const proposito = sanitizarTexto(req.body.proposito) || "General";
        const archivo = `/uploads/cvs/${req.file.filename}`;

        try {
            // Desactiva las versiones anteriores y crea la nueva como activa.
            await pool.execute("UPDATE cvs SET activo = 0");
            const [resultado] = await pool.execute(
                "INSERT INTO cvs (nombre, proposito, archivo, activo) VALUES (?, ?, ?, 1)",
                [nombre, proposito, archivo]
            );
            res.status(201).json({
                mensaje: "CV subido correctamente.",
                id: resultado.insertId,
                nombre,
                proposito,
                archivo,
                activo: 1,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ mensaje: "Error al guardar el CV." });
        }
    });
}

// PUT /api/cvs/:id/activar -> marca una versión como la activa.
export async function activar(req, res) {
    const { id } = req.params;
    try {
        await pool.execute("UPDATE cvs SET activo = 0");
        const [resultado] = await pool.execute("UPDATE cvs SET activo = 1 WHERE id = ?", [id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "CV no encontrado." });
        }
        res.json({ mensaje: "CV activado." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al activar el CV." });
    }
}

// DELETE /api/cvs/:id -> elimina una versión y su archivo físico.
export async function eliminar(req, res) {
    const { id } = req.params;
    try {
        const [filas] = await pool.execute("SELECT * FROM cvs WHERE id = ?", [id]);
        if (filas.length === 0) {
            return res.status(404).json({ mensaje: "CV no encontrado." });
        }
        const cv = filas[0];
        await pool.execute("DELETE FROM cvs WHERE id = ?", [id]);

        // Borra el archivo del disco.
        const ruta = path.join(__dirname, "..", "..", "uploads", "cvs", path.basename(cv.archivo));
        if (fs.existsSync(ruta)) {
            fs.unlinkSync(ruta);
        }
        res.json({ mensaje: "CV eliminado." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al eliminar el CV." });
    }
}
