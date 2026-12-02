// adminRoutes: rutas de gestión de administradores (protegidas con JWT).
import { Router } from "express";
import { autenticar } from "../middleware/autenticar.js";
import { listar, crear, eliminar } from "../controllers/adminController.js";

const router = Router();

// Todas las rutas de admin requieren token válido (y ser admin).
router.use(autenticar);

router.get("/", listar);
router.post("/", crear);
router.delete("/:id", eliminar);

export default router;
