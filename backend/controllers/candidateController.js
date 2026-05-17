const db = require('../config/db');

// Create a new candidate
const createCandidate = async (req, res) => {
    try {
        const { full_name, email, phone, designation, department } = req.body;
        
        if (!full_name || !email) {
            return res.status(400).json({ error: 'Name and Email are required' });
        }

        const newCandidate = await db.query(
            `INSERT INTO candidates (full_name, email, phone, designation, department) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [full_name, email, phone, designation, department]
        );

        res.status(201).json({ success: true, data: newCandidate.rows[0], message: 'Candidate added successfully!' });
    } catch (error) {
        console.error("Error adding candidate:", error.message);
        if (error.code === '23505') { 
            return res.status(400).json({ error: 'Candidate with this email already exists' });
        }
        res.status(500).json({ error: 'Server Error' });
    }
};

// Get all candidates
const getCandidates = async (req, res) => {
    try {
        const allCandidates = await db.query('SELECT * FROM candidates ORDER BY created_at DESC');
        res.status(200).json(allCandidates.rows);
    } catch (error) {
        console.error("Error fetching candidates:", error.message);
        res.status(500).json({ error: 'Server Error' });
    }
};

module.exports = { createCandidate, getCandidates };