// adminController: gestión de cuentas de administrador (listar, crear, eliminar).
import bcrypt from "bcryptjs";
import { pool } from "../database.js";
import { sanitizarTexto } from "../utilidades/sanitizar.js";
import { contrasenaValida } from "../utilidades/validaciones.js";

// GET /api/admin -> lista los administradores (solo id y email, nunca contraseñas).
export async function listar(req, res) {
    try {
        const [filas] = await pool.query("SELECT id, email FROM admin ORDER BY id ASC");
        res.json(filas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al listar los administradores." });
    }
}

// POST /api/admin -> crea un administrador nuevo (email + contraseña con requisitos).
export async function crear(req, res) {
    const { email, contrasena } = req.body;

    if (!email || !contrasena) {
        return res.status(400).json({ mensaje: "Email y contraseña son obligatorios." });
    }

    const emailLimpio = sanitizarTexto(email).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
        return res.status(400).json({ mensaje: "El email no tiene un formato válido." });
    }
    if (!contrasenaValida(contrasena)) {
        return res.status(400).json({ mensaje: "La contraseña no cumple los requisitos." });
    }

    try {
        const hash = await bcrypt.hash(contrasena, 10);
        const [resultado] = await pool.execute(
            "INSERT INTO admin (email, contrasena) VALUES (?, ?)",
            [emailLimpio, hash]
        );
        res.status(201).json({ mensaje: "Administrador creado.", id: resultado.insertId });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ mensaje: "Ya existe un admin con ese email." });
        }
        console.error(error);
        res.status(500).json({ mensaje: "Error al crear el administrador." });
    }
}

// DELETE /api/admin/:id -> elimina un administrador (no se puede borrar a sí mismo).
export async function eliminar(req, res) {
    const { id } = req.params;

    if (Number(id) === Number(req.usuario.id)) {
        return res.status(400).json({ mensaje: "No podés eliminar tu propia cuenta." });
    }

    try {
        const [resultado] = await pool.execute("DELETE FROM admin WHERE id = ?", [id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Administrador no encontrado." });
        }
        res.json({ mensaje: "Administrador eliminado." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al eliminar el administrador." });
    }
}
