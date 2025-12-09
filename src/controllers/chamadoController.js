import { Chamados, Usuarios } from "../models/index.js";

const createChamado = async (req, res) => {
  try {
    const { titulo, descricao, categoria, prioridade } = req.body;
    const usuario_id = req.usuario.userId;

    if (!titulo || !descricao) {
      return res
        .status(400)
        .send({ mensagem: "Insira o titulo e descrição." });
    }

    const novoChamado = await Chamados.create({
      titulo,
      descricao,
      categoria,
      prioridade,
      usuario_id,
    });

    res.status(201).send(novoChamado);
  } catch (error) {
    console.error("Ocorreu um erro ao tentar criar o chamado.", error);
    res.status(500).send({ mensagem: "Erro." });
  }
};

const getAllChamados = async (req, res) => {
  try {
    console.log("Usuário autenticado:", req.usuario);

    const { perfil, userId, id } = req.usuario;
    const usuarioId = userId || id;

    if (!usuarioId) {
      return res
        .status(400)
        .send({ mensagem: "Usuário não foi identificado no tokem." });
    }

    let filtro = {};
    if (perfil !== "tecnico") {
      filtro = { where: { usuario_id: usuarioId } };
    }

    const chamados = await Chamados.findAll({
      ...filtro,
      include: [
        { model: Usuarios, as: "usuario", attributes: ["id", "nome", "email"] },
      ],
      order: [["criado_em", "DESC"]],
    });

    res.status(200).send(chamados);
  } catch (error) {
    console.error("Erro ao procurar os chamados ===>", error);
    res.status(500).send({ mensagem: "Erro" });
  }
};

const getChamadoById = async (req, res) => {
  try {
    const { perfil, userId } = req.usuario;
    const { id } = req.params; // <-- PEGAR O ID CORRETO DA URL

    const chamado = await Chamados.findByPk(id, { // <-- USAR findByPk para buscar pelo ID
      include: [
        { model: Usuarios, as: "usuario", attributes: ["id", "nome", "email"] },
      ],
    });

    if (!chamado) {
      return res.status(404).send({ mensagem: "Não foi possível localizar o chamado" });
    }

    // Lógica de segurança para garantir que o usuário só veja os seus
    if (perfil !== "tecnico" && chamado.usuario_id !== userId) {
      return res.status(403).send({ mensagem: "Não tem acesso" });
    }

    res.status(200).send(chamado);
  } catch (error) {
    console.error("Erro ao buscar chamado por ID:", error);
    res.status(500).send({ mensagem: "Erro." });
  }
};

const updateChamado = async (req, res) => {
  try {
    const { id } = req.params;
    const dadosAtualizacao = req.body;
    const { perfil, userId } = req.usuario;

    const chamado = await Chamados.findByPk(id);

    if (!chamado) {
      return res.status(404).send({ mensagem: "Não foi possível localizar o chamado" });
    }

    if (perfil !== "tecnico") {
      if (chamado.usuario_id !== userId) {
        return res.status(403).send({ mensagem: "Não tem acesso." });
      }
      delete dadosAtualizacao.status;
    }

    await chamado.update(dadosAtualizacao);
    res.status(200).send(chamado);
  } catch (error) {
    console.error("Erro ao tentar atualizar.", error);
    res.status(500).send({ mensagem: "Erro." });
  }
};

const deleteChamado = async (req, res) => {
  try {
    const { id } = req.params;
    const { perfil, userId } = req.usuario;

    const chamado = await Chamados.findByPk(id);

    if (!chamado) {
      return res.status(404).send({ mensagem: "Não foi possível localizar o chamado." });
    }

    if (perfil !== "tecnico" && chamado.usuario_id !== userId) {
      return res.status(403).send({
        mensagem: "Não tem acesso",
      });
    }

    await chamado.destroy();
    res.status(200).send({ mensagem: "O chamado foi renovido com sucesso!" });
  } catch (error) {
    res.status(500).send({ mensagem: "Erro" });
  }
};

export {
  createChamado,
  getAllChamados,
  getChamadoById,
  updateChamado,
  deleteChamado,
};