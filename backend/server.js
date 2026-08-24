const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const requestLogger = require('./middleware/requestLogger');
const authGuard = require('./middleware/authGuard');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const orderRoutes = require('./routes/orderRoutes');

const Customer = require('./models/Customer');
const Restaurant = require('./models/Restaurant');

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(cors());
app.use(express.json());

// Global Request Logger Middleware (Task 3 requirement)
app.use(requestLogger);

// Public Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/restaurants', restaurantRoutes);

// Protected Routes (Task 3 requirement: apply authGuard middleware)
app.use('/api/v1/orders', authGuard, orderRoutes);

// Root test route
app.get('/', (req, res) => {
    res.json({ message: 'QuickBite Food Ordering API is running' });
});

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ success: false, error: 'Endpoint Not Found' });
});

// Global Error Handling Middleware (Task 3 requirement: last middleware)
app.use(errorHandler);

// Seed function for default test data
const seedInitialData = async () => {
    try {
        const customerCount = await Customer.countDocuments();
        if (customerCount === 0) {
            await Customer.create([
                {
                    name: 'Shreeji Sojitra',
                    email: 'shreeji@example.com',
                    phone: '9876543210',
                    address: '123 Tech Park, CHARUSAT University'
                },
                {
                    name: 'Demo Student',
                    email: 'student@example.com',
                    phone: '9123456789',
                    address: '456 Campus Hostels, Anand'
                }
            ]);
            console.log('Sample Customers seeded successfully');
        }

        const restaurantCount = await Restaurant.countDocuments();
        if (restaurantCount === 0) {
            await Restaurant.create([
                {
                    name: 'Spice Hub',
                    cuisine: 'Indian',
                    rating: 4.8,
                    isOpen: true
                },
                {
                    name: 'Pizza Express',
                    cuisine: 'Italian',
                    rating: 4.5,
                    isOpen: true
                },
                {
                    name: 'Dragon Bowl',
                    cuisine: 'Chinese',
                    rating: 4.2,
                    isOpen: false
                },
                {
                    name: 'Burger Corner',
                    cuisine: 'American',
                    rating: 4.6,
                    isOpen: true
                }
            ]);
            console.log('Sample Restaurants seeded successfully');
        }
    } catch (err) {
        console.error('Error seeding initial data:', err.message);
    }
};

// Start Server with Async MongoDB Connection (Task 5 requirement)
const startServer = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/quickbite';
        console.log('Connecting to MongoDB at:', mongoUri);
        await mongoose.connect(mongoUri);
        console.log('MongoDB Connected Successfully');

        await seedInitialData();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    }
};

startServer();
