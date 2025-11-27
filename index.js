const express = require('express');
const cors = require('cors');   // <--- ADICIONE
const mainRouter = require('./Router/mainRouter');

require('./Database/connection');

const app = express();
const port = 3000;

app.use(cors());  // <--- ADICIONE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/', mainRouter);

app.listen(port, () => {
    console.log('Servidor Iniciado na porta ' + port);
});
