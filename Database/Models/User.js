const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const UserSchema = new Schema(
    {
        nome: { type: String },
        email: {type: String},
        senha: { type: String }
    }
);

module.exports = UserSchema;
