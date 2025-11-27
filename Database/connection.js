const mongoose = require('mongoose');
const UserSchema = require('./Models/User.js');

let userConnection;

const connection = mongoose.createConnection(
  'mongodb+srv://anabanana:12345@nebulas.kdyn2ko.mongodb.net/?appName=nebulas'
);

connection.on("error", (err) => {
  console.log("Erro ao se conectar no DB: " + err);
});

connection.on("open", () => {
  console.log("Conexão estabelecida com o DB");
});

userConnection = connection.model("User", UserSchema, "User");

module.exports = { userConnection };
