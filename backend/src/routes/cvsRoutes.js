// cvsRoutes: rutas de gestión de los CV (versiones).
import { Router } from "express";
import { autenticar } from "../middleware/autenticar.js";
import { listar, subir, activar, eliminar } from "../controllers/cvsController.js";

const router = Router();

// Listado público (el portfolio lo muestra sin token).
router.get("/", listar);

// Escritura protegida (solo admin).
router.post("/", autenticar, subir);
router.put("/:id/activar", autenticar, activar);
router.delete("/:id", autenticar, eliminar);

export default router;
