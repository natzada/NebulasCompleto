const express = require("express");
const path = require("path");

const connection = require("../Database/connection");
const { error } = require("console");

const Router = express.Router();

Router.get("/getUsers", async (req, res) => {
  const users = await connection.userConnection.find({});
  res.json(users);
});

Router.post("/saveUser", async (req, res) => {
  const nome = req.body.nome;
  const email = req.body.email;
  const senha = req.body.senha;

  await connection.userConnection.create({
    nome: nome,
    email: email,
    senha: senha,
  });

  res.sendStatus(200);
});

Router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: "Email e senha são obrigatórios" });
    }

    const user = await connection.userConnection.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Nenhuma conta com esse email" });
    }

    const valid = user.senha === senha;
    return res.json({ login: valid });

  } catch (error) {
    return res.status(500).json({ error: "Erro interno" });
  }
});


module.exports = Router;
