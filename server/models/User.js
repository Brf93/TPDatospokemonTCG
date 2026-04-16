const mongoose = require('mongoose');

const cardRefSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, default: '' },
  rarity: { type: String, default: '' },
  count: { type: Number, default: 1 }
}, { _id: false });

const userSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  cantidadDeCartas: {
    type: Number,
    default: 0
  },
  cartas: [cardRefSchema]
}, { timestamps: true });

userSchema.pre('save', function(next) {
  this.cantidadDeCartas = this.cartas ? this.cartas.reduce((sum, carta) => sum + (carta.count || 1), 0) : 0;
  next();
});

module.exports = mongoose.model('User', userSchema);
