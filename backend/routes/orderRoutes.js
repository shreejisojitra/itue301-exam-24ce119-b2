const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// POST /api/v1/orders (Protected) - Create new order
router.post('/', async (req, res, next) => {
    try {
        const { customerId, restaurantId, items, totalAmount, deliveryAddress } = req.body;

        // Use logged in customer ID if customerId not explicitly passed
        const targetCustomerId = customerId || req.user?.id;

        const order = new Order({
            customerId: targetCustomerId,
            restaurantId,
            items,
            totalAmount,
            deliveryAddress,
            status: 'pending'
        });

        // Save with Mongoose schema validation
        const savedOrder = await order.save();

        // Populate references before returning 201 response
        const populatedOrder = await Order.findById(savedOrder._id)
            .populate('customerId', 'name email')
            .populate('restaurantId', 'name cuisine');

        return res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: populatedOrder
        });
    } catch (err) {
        // Pass to global error handler for custom structured JSON validation error response
        next(err);
    }
});

// GET /api/v1/orders (Protected) - Return all orders for logged-in customer or all for admin
router.get('/', async (req, res, next) => {
    try {
        const filter = {};
        // If not requesting all orders (e.g. admin), filter by authenticated customer
        if (req.query.all !== 'true' && req.user?.id) {
            filter.customerId = req.user.id;
        }

        const orders = await Order.find(filter)
            .populate('customerId', 'name email')
            .populate('restaurantId', 'name cuisine')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (err) {
        next(err);
    }
});

// PATCH /api/v1/orders/:id/status (Protected) - Update order status
router.patch('/:id/status', async (req, res, next) => {
    try {
        const { status } = req.body;

        const validStatuses = ['pending', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Validation Failure',
                message: `Status must be one of: ${validStatuses.join(', ')}`
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        )
            .populate('customerId', 'name email')
            .populate('restaurantId', 'name cuisine');

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            data: order
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
