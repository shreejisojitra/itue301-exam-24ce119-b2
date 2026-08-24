const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// POST /api/v1/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required for login'
            });
        }

        // Find or create customer for easy testing
        let customer = await Customer.findOne({ email: email.toLowerCase() });
        if (!customer) {
            customer = await Customer.create({
                name: req.body.name || email.split('@')[0],
                email: email.toLowerCase(),
                phone: req.body.phone || '123-456-7890',
                address: req.body.address || '123 Main St'
            });
        }

        const payload = {
            id: customer._id,
            name: customer.name,
            email: customer.email
        };

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET || 'quickbite_secret_key_2026',
            { expiresIn: '24h' }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            customer
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
