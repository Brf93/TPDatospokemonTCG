const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Card = require('../models/Card');

router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, 'nombre cartas').sort({ nombre: 1 });
    const formattedUsers = users.map(user => ({
      _id: user._id,
      nombre: user.nombre,
      cantidadDeCartas: user.cartas ? user.cartas.length : 0
    }));
    res.json(formattedUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/owned', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const ownedCardIds = user.cartas.map(c => c.id);
    const cards = await Card.find({ id: { $in: ownedCardIds } });
    
    const cardsWithCount = cards.map(card => {
      const userCard = user.cartas.find(c => c.id === card.id);
      return { ...card.toObject(), count: userCard ? userCard.count : 1 };
    });
    
    res.json(cardsWithCount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/missing', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const ownedCardIds = user.cartas.map(c => c.id);
    const missingCards = await Card.find({ id: { $nin: ownedCardIds } });
    
    res.json(missingCards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
