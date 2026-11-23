require('dotenv').config();

const app = require('./app');
const conectarDB = require('./config/database');
const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    await conectarDB();
    app.listen(PORT, () => console.log(`API ejecutándose en http://localhost:${PORT}`));
  } catch (error) {
    console.error('No se pudo iniciar la API:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
