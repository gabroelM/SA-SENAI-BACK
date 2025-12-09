import "dotenv/config";
import express from "express";
import cors from "cors";
import { database, connectDatabase } from "./database.js";

import "./models/index.js";

import authRoutes from "./routes/authRotes.js";
import chamadosRoutes from "./routes/chamados.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/chamados", chamadosRoutes);
app.use('/usuarios', usuariosRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  try {
    await connectDatabase();
    // Usamos 'alter: true' para garantir que as tabelas sejam atualizadas sem deletar dados
    await database.sync({ alter: true });
    console.log('Tabelas sincronizadas.');
    console.log(`Servidor rodando na porta ${PORT}`);
  } catch (error) {
    console.error('Erro ao sincronizar com as tabelas ou de conexão com o servidor.', error);
    // Se o ECONNREFUSED estiver aqui, o problema é externo (próxima seção)
  }
});

//await database.sync({alter : true})//