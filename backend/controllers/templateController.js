const db = require('../config/db');

const createTemplate = async (req, res) => {
    try {
        const { name, body_html } = req.body;

        if (!name || !body_html) {
            return res.status(400).json({ error: 'Please provide template name and body' });
        }

        const newTemplate = await db.query(
            `INSERT INTO templates (name, body_html) VALUES ($1, $2) RETURNING *`,
            [name, body_html]
        );

        res.status(201).json({ success: true, data: newTemplate.rows[0], message: 'Template saved successfully!' });
    } catch (error) {
        console.error("Error saving template:", error.message);
        if (error.code === '23505') { 
            return res.status(400).json({ error: 'A template with this name already exists' });
        }
        res.status(500).json({ error: 'Server Error' });
    }
};

// ADD THIS NEW FUNCTION TO FETCH ALL TEMPLATES
const getTemplates = async (req, res) => {
    try {
        const allTemplates = await db.query('SELECT * FROM templates ORDER BY created_at DESC');
        res.status(200).json(allTemplates.rows);
    } catch (error) {
        console.error("Error fetching templates:", error.message);
        res.status(500).json({ error: 'Server Error' });
    }
};

// UPDATE EXPORTS TO INCLUDE getTemplates
module.exports = { createTemplate, getTemplates };