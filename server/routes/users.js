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
      cantidadDeCartas: user.cartas ? user.cartas.reduce((sum, carta) => sum + (carta.count || 1), 0) : 0
    }));
    res.json(formattedUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const nombre = String(req.body?.nombre || '').trim();

    if (!nombre) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const existingUser = await User.findOne({ nombre });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const user = await User.create({
      nombre,
      cartas: []
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        _id: user._id,
        nombre: user.nombre,
        cantidadDeCartas: user.cantidadDeCartas,
        cartas: user.cartas
      }
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'User already exists' });
    }

    res.status(500).json({ message: error.message });
  }
});

router.post('/delete-many', async (req, res) => {
  try {
    const userIds = Array.isArray(req.body?.userIds) ? req.body.userIds.filter(Boolean) : [];

    if (userIds.length === 0) {
      return res.status(400).json({ message: 'No users selected' });
    }

    const result = await User.deleteMany({ _id: { $in: userIds } });

    res.json({
      message: 'Users deleted successfully',
      deletedCount: result.deletedCount || 0
    });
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
    const cards = await Card.find({ id: { $in: ownedCardIds }, isDeleted: { $ne: true } });
    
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
    const missingCards = await Card.find({ id: { $nin: ownedCardIds }, isDeleted: { $ne: true } });
    
    res.json(missingCards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/cards', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { cardId, name, rarity, count } = req.body;
    const parsedCount = Number.parseInt(count, 10);

    if (!cardId || Number.isNaN(parsedCount) || parsedCount < 1) {
      return res.status(400).json({ message: 'Invalid card data' });
    }

    const card = await Card.findOne({ id: cardId, isDeleted: { $ne: true } });
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    const existingCard = user.cartas.find(c => c.id === card.id);
    if (existingCard) {
      existingCard.count = (existingCard.count || 1) + parsedCount;
      existingCard.name = card.name || name || existingCard.name;
      existingCard.rarity = card.rarity || rarity || existingCard.rarity;
    } else {
      user.cartas.push({
        id: card.id,
        name: card.name || name || '',
        rarity: card.rarity || rarity || '',
        count: parsedCount
      });
    }

    await user.save();

    res.json({
      message: 'Card added to user',
      user: {
        _id: user._id,
        nombre: user.nombre,
        cantidadDeCartas: user.cantidadDeCartas,
        cartas: user.cartas
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/cards/remove', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { cardId, count } = req.body;
    const parsedCount = Number.parseInt(count, 10);

    if (!cardId || Number.isNaN(parsedCount) || parsedCount < 1) {
      return res.status(400).json({ message: 'Invalid card data' });
    }

    const existingCard = user.cartas.find(c => c.id === cardId);
    if (!existingCard) {
      return res.status(404).json({ message: 'Card not owned by user' });
    }

    const ownedCount = existingCard.count || 1;
    if (parsedCount > ownedCount) {
      return res.status(400).json({ message: 'Cannot remove more cards than the user owns' });
    }

    if (parsedCount === ownedCount) {
      user.cartas = user.cartas.filter(c => c.id !== cardId);
    } else {
      existingCard.count = ownedCount - parsedCount;
    }

    await user.save();

    res.json({
      message: 'Card removed from user',
      user: {
        _id: user._id,
        nombre: user.nombre,
        cantidadDeCartas: user.cantidadDeCartas,
        cartas: user.cartas
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
