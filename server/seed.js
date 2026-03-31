const mongoose = require('mongoose');
const Card = require('./models/Card');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pokemonTCG';

const sampleCards = [
  {
    artist: 'Mitsuhu Arita',
    id: 'base1-1',
    name: 'Blastoise',
    types: ['Agua'],
    hp: '120',
    number: '1',
    rarity: 'Rara holográfica',
    images: { large: 'https://images.pokemontcg.io/base1/1_hires.png', small: 'https://images.pokemontcg.io/base1/1.png' },
    attacks: [{ name: 'Hydro Pump', cost: ['Agua', 'Agua', 'Agua'], damage: '40+', text: 'Hace 40 más de daño por cada Energía Agua unida a este Pokémon.', convertedEnergyCost: 3 }],
    weaknesses: [{ type: 'Eléctrico', value: '×2' }],
    resistances: [{ type: 'Lucha', value: '-30' }],
    retreatCost: ['Agua', 'Agua'],
    convertedRetreatCost: 2,
    supertype: 'Pokémon',
    subtypes: ['Stage 2'],
    evolvesFrom: 'Wartortle'
  },
  {
    artist: 'Mitsuhu Arita',
    id: 'base1-2',
    name: 'Charizard',
    types: ['Fuego'],
    hp: '120',
    number: '2',
    rarity: 'Rara holográfica',
    images: { large: 'https://images.pokemontcg.io/base1/2_hires.png', small: 'https://images.pokemontcg.io/base1/2.png' },
    attacks: [{ name: 'Fire Spin', cost: ['Fuego', 'Fuego', 'Fuego', 'Fuego'], damage: '100', text: 'Descarta 2 Energías Fuego unidas a este Pokémon.', convertedEnergyCost: 4 }],
    weaknesses: [{ type: 'Agua', value: '×2' }],
    resistances: [{ type: 'Lucha', value: '-30' }],
    retreatCost: ['Incoloro', 'Incoloro'],
    convertedRetreatCost: 2,
    supertype: 'Pokémon',
    subtypes: ['Stage 2'],
    evolvesFrom: 'Charmeleon'
  },
  {
    artist: 'Mitsuhu Arita',
    id: 'base1-3',
    name: 'Venusaur',
    types: ['Planta'],
    hp: '120',
    number: '3',
    rarity: 'Rara holográfica',
    images: { large: 'https://images.pokemontcg.io/base1/3_hires.png', small: 'https://images.pokemontcg.io/base1/3.png' },
    attacks: [{ name: 'Solar Beam', cost: ['Planta', 'Planta', 'Planta', 'Planta'], damage: '60', text: '', convertedEnergyCost: 4 }],
    weaknesses: [{ type: 'Fuego', value: '×2' }],
    resistances: [{ type: 'Lucha', value: '-30' }],
    retreatCost: ['Incoloro', 'Incoloro', 'Incoloro'],
    convertedRetreatCost: 3,
    supertype: 'Pokémon',
    subtypes: ['Stage 2'],
    evolvesFrom: 'Ivysaur'
  },
  {
    artist: 'Ken Sugimori',
    id: 'base1-4',
    name: 'Pikachu',
    types: ['Eléctrico'],
    hp: '40',
    number: '4',
    rarity: 'Común',
    images: { large: 'https://images.pokemontcg.io/base1/4_hires.png', small: 'https://images.pokemontcg.io/base1/4.png' },
    attacks: [{ name: 'Thundershock', cost: ['Eléctrico'], damage: '10', text: 'Lanza 1 moneda. Si es cara, el Pokémon Defensor también queda Paralizado.', convertedEnergyCost: 1 }],
    weaknesses: [{ type: 'Lucha', value: '×2' }],
    resistances: [{ type: 'Metal', value: '-30' }],
    retreatCost: ['Incoloro'],
    convertedRetreatCost: 1,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  },
  {
    artist: 'Mitsuhu Arita',
    id: 'base1-5',
    name: 'Mewtwo',
    types: ['Psíquico'],
    hp: '80',
    number: '5',
    rarity: 'Rara holográfica',
    images: { large: 'https://images.pokemontcg.io/base1/5_hires.png', small: 'https://images.pokemontcg.io/base1/5.png' },
    attacks: [{ name: 'Psychic', cost: ['Psíquico', 'Psíquico', 'Psíquico'], damage: '30+', text: 'Hace 30 más de daño por cada carta de Energía Psíquica unida al Pokémon Defensor.', convertedEnergyCost: 3 }],
    weaknesses: [{ type: 'Psíquico', value: '×2' }],
    resistances: [],
    retreatCost: ['Incoloro', 'Incoloro'],
    convertedRetreatCost: 2,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  },
  {
    artist: 'Kagemaru Himeno',
    id: 'base1-6',
    name: 'Mew',
    types: ['Psíquico'],
    hp: '50',
    number: '6',
    rarity: 'Rara holográfica',
    images: { large: 'https://images.pokemontcg.io/base1/6_hires.png', small: 'https://images.pokemontcg.io/base1/6.png' },
    attacks: [{ name: 'Psybeam', cost: ['Psíquico'], damage: '20', text: 'El Pokémon Defensor pasa a Confundido.', convertedEnergyCost: 1 }],
    weaknesses: [{ type: 'Psíquico', value: '×2' }],
    resistances: [],
    retreatCost: ['Incoloro'],
    convertedRetreatCost: 1,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  },
  {
    artist: 'Ken Sugimori',
    id: 'base1-7',
    name: 'Bulbasaur',
    types: ['Planta'],
    hp: '40',
    number: '7',
    rarity: 'Común',
    images: { large: 'https://images.pokemontcg.io/base1/7_hires.png', small: 'https://images.pokemontcg.io/base1/7.png' },
    attacks: [{ name: 'Vine Whip', cost: ['Planta'], damage: '10', text: '', convertedEnergyCost: 1 }],
    weaknesses: [{ type: 'Fuego', value: '×2' }],
    resistances: [{ type: 'Lucha', value: '-30' }],
    retreatCost: ['Incoloro'],
    convertedRetreatCost: 1,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  },
  {
    artist: 'Ken Sugimori',
    id: 'base1-8',
    name: 'Charmander',
    types: ['Fuego'],
    hp: '50',
    number: '8',
    rarity: 'Común',
    images: { large: 'https://images.pokemontcg.io/base1/8_hires.png', small: 'https://images.pokemontcg.io/base1/8.png' },
    attacks: [{ name: 'Ember', cost: ['Fuego'], damage: '30', text: 'Descarta 1 Energía de este Pokémon.', convertedEnergyCost: 1 }],
    weaknesses: [{ type: 'Agua', value: '×2' }],
    resistances: [{ type: 'Lucha', value: '-30' }],
    retreatCost: ['Incoloro'],
    convertedRetreatCost: 1,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  },
  {
    artist: 'Ken Sugimori',
    id: 'base1-9',
    name: 'Squirtle',
    types: ['Agua'],
    hp: '50',
    number: '9',
    rarity: 'Común',
    images: { large: 'https://images.pokemontcg.io/base1/9_hires.png', small: 'https://images.pokemontcg.io/base1/9.png' },
    attacks: [{ name: 'Bubble', cost: ['Agua'], damage: '10', text: 'Lanza 1 moneda. Si es cara, el Pokémon Defensor pasa a Confundido.', convertedEnergyCost: 1 }],
    weaknesses: [{ type: 'Eléctrico', value: '×2' }],
    resistances: [{ type: 'Lucha', value: '-30' }],
    retreatCost: ['Incoloro'],
    convertedRetreatCost: 1,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  },
  {
    artist: 'Ken Sugimori',
    id: 'base1-10',
    name: 'Snorlax',
    types: ['Incoloro'],
    hp: '90',
    number: '10',
    rarity: 'Rara',
    images: { large: 'https://images.pokemontcg.io/base1/11_hires.png', small: 'https://images.pokemontcg.io/base1/11.png' },
    attacks: [{ name: 'Body Slam', cost: ['Incoloro', 'Incoloro', 'Incoloro'], damage: '30+', text: 'Lanza 1 moneda. Si es cara, hace 30 más de daño.', convertedEnergyCost: 3 }],
    weaknesses: [{ type: 'Lucha', value: '×2' }],
    resistances: [{ type: 'Psíquico', value: '-30' }],
    retreatCost: ['Incoloro', 'Incoloro', 'Incoloro'],
    convertedRetreatCost: 3,
    supertype: 'Pokémon',
    subtypes: ['Basic']
  }
];

const sampleUsers = [
  {
    nombre: 'Ash Ketchum',
    cantidadDeCartas: 6,
    cartas: [
      { id: 'base1-4', name: 'Pikachu', rarity: 'Común', count: 2 },
      { id: 'base1-7', name: 'Bulbasaur', rarity: 'Común', count: 1 },
      { id: 'base1-8', name: 'Charmander', rarity: 'Común', count: 1 },
      { id: 'base1-9', name: 'Squirtle', rarity: 'Común', count: 1 },
      { id: 'base1-2', name: 'Charizard', rarity: 'Rara holográfica', count: 1 },
      { id: 'base1-5', name: 'Mewtwo', rarity: 'Rara holográfica', count: 1 }
    ]
  },
  {
    nombre: 'Misty',
    cantidadDeCartas: 3,
    cartas: [
      { id: 'base1-1', name: 'Blastoise', rarity: 'Rara holográfica', count: 1 },
      { id: 'base1-9', name: 'Squirtle', rarity: 'Común', count: 1 },
      { id: 'base1-10', name: 'Snorlax', rarity: 'Rara', count: 1 }
    ]
  },
  {
    nombre: 'Brock',
    cantidadDeCartas: 2,
    cartas: [
      { id: 'base1-3', name: 'Venusaur', rarity: 'Rara holográfica', count: 1 },
      { id: 'base1-7', name: 'Bulbasaur', rarity: 'Común', count: 1 }
    ]
  },
  {
    nombre: 'Gary Oak',
    cantidadDeCartas: 4,
    cartas: [
      { id: 'base1-2', name: 'Charizard', rarity: 'Rara holográfica', count: 1 },
      { id: 'base1-5', name: 'Mewtwo', rarity: 'Rara holográfica', count: 1 },
      { id: 'base1-6', name: 'Mew', rarity: 'Rara holográfica', count: 1 },
      { id: 'base1-10', name: 'Snorlax', rarity: 'Rara', count: 1 }
    ]
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Conectado a MongoDB');

    await Card.deleteMany({});
    await User.deleteMany({});

    const insertedCards = await Card.insertMany(sampleCards);
    console.log(`Insertadas ${insertedCards.length} cartas`);

    const cardIdMap = {};
    insertedCards.forEach(card => {
      cardIdMap[card.id] = card._id;
    });

    const usersWithRefs = sampleUsers.map(user => ({
      ...user,
      cartas: user.cartas.map(c => ({
        ...c,
        _id: undefined
      }))
    }));

    const insertedUsers = await User.insertMany(usersWithRefs);
    console.log(`Insertados ${insertedUsers.length} Users`);

    console.log('\n¡Seed completado exitosamente!');
    console.log('Colecciones creadas: cards, users');

  } catch (error) {
    console.error('Error durante el seed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Desconectado de MongoDB');
  }
}

seed();
