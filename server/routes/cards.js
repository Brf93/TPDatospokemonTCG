const express = require('express');
const router = express.Router();
const Card = require('../models/Card');

router.get('/', async (req, res) => {
  try {
    const { type, search } = req.query;
    let query = {};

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

router.get('/:id', async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }
    res.json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/types/list', async (req, res) => {
  try {
    const types = await Card.distinct('types');
    res.json(types.sort());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
