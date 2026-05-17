const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db'); // Tests DB connection

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Allows parsing JSON from the frontend

// Basic Test Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'Success', message: 'Offer Builder API is live!' });
});

// Template Routes
app.use('/api/templates', require('./routes/templateRoutes'));

// Add Candidate Routes HERE!
app.use('/api/candidates', require('./routes/candidateRoutes'));

// Add Offer Routes HERE!
app.use('/api/offers', require('./routes/offerRoutes'));

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});