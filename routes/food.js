const express = require('express');
const Food = require('../models/Food');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/food/add — Add food donation (donor only)
router.post('/add', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({ message: 'Only donors can add food donations.' });
    }

    const { foodType, quantity, location, expiresAt } = req.body;

    if (!foodType || !quantity || !location) {
      return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    const food = new Food({
      foodType,
      quantity,
      location,
      donatedBy: req.user.id,
      expiresAt: expiresAt || null,
    });

    await food.save();

    // Populate donor info before returning
    await food.populate('donatedBy', 'name email');

    res.status(201).json({ message: 'Food donation added successfully!', food });
  } catch (err) {
    console.error('Add food error:', err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// GET /api/food/all — Get all available foods (public)
router.get('/all', async (req, res) => {
  try {
    const foods = await Food.find({ status: 'available' })
      .populate('donatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(foods);
  } catch (err) {
    console.error('Get all foods error:', err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// GET /api/food/my-donations — Get donor's own donations (protected)
router.get('/my-donations', authMiddleware, async (req, res) => {
  try {
    const foods = await Food.find({ donatedBy: req.user.id })
      .populate('claimedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json(foods);
  } catch (err) {
    console.error('My donations error:', err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// GET /api/food/my-claims — Get NGO/volunteer claimed foods (protected)
router.get('/my-claims', authMiddleware, async (req, res) => {
  try {
    const foods = await Food.find({ claimedBy: req.user.id })
      .populate('donatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(foods);
  } catch (err) {
    console.error('My claims error:', err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// PUT /api/food/claim/:id — Claim a food item (ngo/volunteer only)
router.put('/claim/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'donor') {
      return res.status(403).json({ message: 'Donors cannot claim food items.' });
    }

    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: 'Food item not found.' });
    }

    if (food.status !== 'available') {
      return res.status(400).json({ message: 'This food item is no longer available.' });
    }

    food.status = 'claimed';
    food.claimedBy = req.user.id;
    await food.save();

    await food.populate('donatedBy', 'name email');
    await food.populate('claimedBy', 'name email role');

    res.json({ message: 'Food claimed successfully!', food });
  } catch (err) {
    console.error('Claim food error:', err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// PUT /api/food/collect/:id — Mark food as collected (protected)
router.put('/collect/:id', authMiddleware, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: 'Food item not found.' });
    }

    if (food.status !== 'claimed') {
      return res.status(400).json({ message: 'This food item must be claimed before collecting.' });
    }

    // Only the claimer or donor can mark as collected
    if (
      food.claimedBy.toString() !== req.user.id &&
      food.donatedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'You are not authorized to mark this as collected.' });
    }

    food.status = 'collected';
    await food.save();

    await food.populate('donatedBy', 'name email');
    await food.populate('claimedBy', 'name email role');

    res.json({ message: 'Food marked as collected!', food });
  } catch (err) {
    console.error('Collect food error:', err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// GET /api/food/stats — Get global stats (public)
router.get('/stats', async (req, res) => {
  try {
    const totalDonations = await Food.countDocuments();
    const totalClaimed = await Food.countDocuments({ status: { $in: ['claimed', 'collected'] } });
    const totalCollected = await Food.countDocuments({ status: 'collected' });
    const activeDonors = await Food.distinct('donatedBy');

    res.json({
      totalDonations,
      totalClaimed,
      totalCollected,
      activeDonors: activeDonors.length,
    });
  } catch (err) {
    console.error('Stats error:', err.message);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
