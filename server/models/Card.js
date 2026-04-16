const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
  artist: { type: String, default: '' },
  attacks: [{
    convertedEnergyCost: Number,
    cost: [String],
    damage: String,
    name: String,
    text: String
  }],
  convertedRetreatCost: { type: Number, default: 0 },
  evolvesFrom: { type: String, default: '' },
  evolvesTo: [String],
  flavorText: { type: String, default: '' },
  hp: { type: String, default: '0' },
  id: { type: String, required: true, unique: true },
  images: {
    large: { type: String, default: '' },
    small: { type: String, default: '' }
  },
  isDeleted: { type: Boolean, default: false },
  legalities: {
    expanded: String,
    standard: String,
    unlimited: String
  },
  level: { type: String, default: '' },
  name: { type: String, required: true },
  nationalPokedexNumbers: [Number],
  number: { type: String, default: '' },
  rarity: { type: String, default: 'Common' },
  resistances: [{
    type: { type: String },
    value: { type: String }
  }],
  retreatCost: [String],
  rules: [String],
  subtypes: [String],
  supertype: { type: String, default: 'Pokémon' },
  types: [String],
  weaknesses: [{
    type: { type: String },
    value: { type: String }
  }]
}, { timestamps: true });

cardSchema.virtual('type').get(function() {
  return this.types && this.types.length > 0 ? this.types[0] : 'Incoloro';
});

cardSchema.set('toJSON', { virtuals: true });
cardSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Card', cardSchema);
