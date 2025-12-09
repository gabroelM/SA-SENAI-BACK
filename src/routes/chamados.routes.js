import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createChamado,
  getAllChamados,
  getChamadoById,
  updateChamado,
  deleteChamado,
} from "../controllers/chamadoController.js";

const chamadosRoutes = Router();

chamadosRoutes.use(authMiddleware);
chamadosRoutes.post("/criarChamado", createChamado);
chamadosRoutes.get("/tudo", getAllChamados); // Rota para TODOS
chamadosRoutes.get("/:id", getChamadoById); // Rota para 1 ID
chamadosRoutes.put("/:id", updateChamado);
chamadosRoutes.delete("/:id", deleteChamado);

export default chamadosRoutes;