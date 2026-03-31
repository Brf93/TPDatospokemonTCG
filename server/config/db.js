const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pokemonTCG';

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB conectado correctamente');
  } catch (error) {
    console.error('Error de conexión a MongoDB:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
