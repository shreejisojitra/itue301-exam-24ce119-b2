const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');

// GET /api/v1/restaurants (Public)
router.get('/', async (req, res, next) => {
    try {
        const restaurants = await Restaurant.find().sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            count: restaurants.length,
            data: restaurants
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/v1/restaurants (Public / Admin helper)
router.post('/', async (req, res, next) => {
    try {
        const restaurant = await Restaurant.create(req.body);
        return res.status(201).json({
            success: true,
            data: restaurant
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
