const express = require('express');
const router = express.Router();
const Card = require('../models/Card');
const User = require('../models/User');

router.get('/', async (req, res) => {
  try {
    const { type, search } = req.query;
    let query = { isDeleted: { $ne: true } };

    if (type && type !== 'all') {
      query.types = type;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const cards = await Card.find(query).sort({ name: 1 });
    res.json(cards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const payload = req.body || {};
    const cardId = String(payload.id || '').trim();
    const name = String(payload.name || '').trim();

    if (!cardId || !name) {
      return res.status(400).json({ message: 'Card id and name are required' });
    }

    const existingCard = await Card.findOne({ id: cardId });
    if (existingCard && !existingCard.isDeleted) {
      return res.status(409).json({ message: 'Card already exists' });
    }

    const cardData = {
      ...payload,
      id: cardId,
      name,
      isDeleted: false
    };

    const savedCard = await Card.findOneAndUpdate(
      { id: cardId },
      cardData,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(savedCard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/types/list', async (req, res) => {
  try {
    const types = await Card.distinct('types', { isDeleted: { $ne: true } });
    res.json(types.sort());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const card = await Card.findOne({ id: req.params.id, isDeleted: { $ne: true } });
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }
    res.json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const cardId = req.params.id;
    const card = await Card.findOne({ id: cardId });

    if (!card || card.isDeleted) {
      return res.status(404).json({ message: 'Card not found' });
    }

    card.isDeleted = true;
    await card.save();

    await User.updateMany(
      { 'cartas.id': cardId },
      { $pull: { cartas: { id: cardId } } }
    );

    res.json({ message: 'Card deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
