const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const FarmaciaSchema = new Schema(
    {
        produto: { type: String },
        quantidade: { type: Number }
    }
);

module.exports = ProdutosSchema;
