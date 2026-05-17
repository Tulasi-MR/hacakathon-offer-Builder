const db = require('../config/db');
const puppeteer = require('puppeteer');

const generateOffer = async (req, res) => {
    try {
        const { candidate_id, template_id, salary, joining_date } = req.body;

        if (!salary || salary <= 0) {
            return res.status(400).json({ error: 'Salary must be a positive number greater than 0.' });
        }
        
        const today = new Date();
        const dojDate = new Date(joining_date);
        if (dojDate <= today) {
            return res.status(400).json({ error: 'Joining date must be in the future.' });
        }

        const candidateRes = await db.query('SELECT * FROM candidates WHERE id = $1', [candidate_id]);
        const templateRes = await db.query('SELECT * FROM templates WHERE id = $1', [template_id]);

        if (candidateRes.rows.length === 0 || templateRes.rows.length === 0) {
            return res.status(404).json({ error: 'Candidate or Template not found.' });
        }

        const candidate = candidateRes.rows[0];
        const template = templateRes.rows[0];

        let generated_html = template.body_html;
        generated_html = generated_html.replace(/{{name}}/g, candidate.full_name);
        generated_html = generated_html.replace(/{{designation}}/g, candidate.designation);
        generated_html = generated_html.replace(/{{salary}}/g, salary);
        generated_html = generated_html.replace(/{{doj}}/g, joining_date);

        const newOffer = await db.query(
            `INSERT INTO offers (candidate_id, template_id, salary, joining_date, generated_html, status) 
             VALUES ($1, $2, $3, $4, $5, 'Draft') RETURNING *`,
            [candidate_id, template_id, salary, joining_date, generated_html]
        );

        await db.query(
            `INSERT INTO offer_versions (offer_id, version, html_snapshot, change_note) 
             VALUES ($1, 1, $2, 'Initial Draft Generation')`,
            [newOffer.rows[0].id, generated_html]
        );

        res.status(201).json({ success: true, message: 'Offer generated successfully!', offer: newOffer.rows[0] });

    } catch (error) {
        console.error("Error generating offer:", error.message);
        res.status(500).json({ error: 'Server Error while generating offer' });
    }
};

const getOffers = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT o.*, c.full_name, c.designation, t.name as template_name 
            FROM offers o
            JOIN candidates c ON o.candidate_id = c.id
            JOIN templates t ON o.template_id = t.id
            ORDER BY o.created_at DESC
        `);
        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch offers' });
    }
};

const downloadPdf = async (req, res) => {
    try {
        const { id } = req.params;
        const offerRes = await db.query(`
            SELECT o.generated_html, o.status, c.full_name, c.designation 
            FROM offers o 
            JOIN candidates c ON o.candidate_id = c.id 
            WHERE o.id = $1
        `, [id]);
        
        if (offerRes.rows.length === 0) return res.status(404).json({ error: 'Offer not found' });
        
        const { generated_html, status, full_name, designation } = offerRes.rows[0];
        const isDraft = status === 'Draft';
        const currentDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        const styledHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f5; color: #27272a; }
                    .page-container { width: 100%; max-width: 800px; margin: 0 auto; background: white; padding: 60px 80px; box-sizing: border-box; border-top: 12px solid transparent; border-image: linear-gradient(to right, #4f46e5, #ec4899, #f97316) 1; }
                    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e4e4e7; padding-bottom: 25px; margin-bottom: 40px; }
                    .company-logo { font-size: 32px; font-weight: 900; margin: 0; background: -webkit-linear-gradient(45deg, #4f46e5, #db2777); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: -1px; }
                    .company-address { color: #71717a; font-size: 13px; margin-top: 5px; }
                    .meta-info { text-align: right; color: #52525b; font-size: 14px; }
                    .to-section { margin-bottom: 40px; background-color: #f8fafc; padding: 20px; border-radius: 8px; border-left: 4px solid #4f46e5; }
                    .to-section p { margin: 5px 0; font-size: 15px; }
                    .to-section strong { color: #18181b; }
                    .content { line-height: 1.8; font-size: 16px; color: #3f3f46; }
                    .footer { margin-top: 80px; padding-top: 20px; border-top: 1px solid #e4e4e7; font-size: 12px; color: #a1a1aa; text-align: center; }
                    .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 140px; font-weight: 900; color: rgba(244, 63, 94, 0.04); z-index: 0; pointer-events: none; }
                    .content-wrapper { position: relative; z-index: 1; }
                </style>
            </head>
            <body>
                <div class="page-container">
                    ${isDraft ? '<div class="watermark">DRAFT</div>' : ''}
                    <div class="header">
                        <div>
                            <h1 class="company-logo">OfferGen Tech</h1>
                            <p class="company-address">123 Innovation Blvd, Tech Valley, CA 94043</p>
                            <p class="company-address">careers@offergen.tech | (555) 123-4567</p>
                        </div>
                        <div class="meta-info">
                            <strong>Date:</strong> ${currentDate}<br/>
                            <strong>Ref ID:</strong> OFR-${id}-2026
                        </div>
                    </div>
                    <div class="content-wrapper">
                        <div class="to-section">
                            <p><strong>To:</strong> ${full_name}</p>
                            <p><strong>Position:</strong> ${designation}</p>
                        </div>
                        <div class="content">
                            ${generated_html}
                        </div>
                        <div class="footer">
                            This is an officially generated offer letter via OfferGen Pro.<br/>
                            Confidential & Proprietary © ${new Date().getFullYear()} OfferGen Tech Inc.
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;

        const browser = await puppeteer.launch({ headless: 'new' });
        const page = await browser.newPage();
        await page.setContent(styledHtml, { waitUntil: 'networkidle0' });
        
        const pdfBuffer = await page.pdf({ 
            format: 'A4', 
            printBackground: true,
            margin: { top: '0', bottom: '0', left: '0', right: '0' } 
        });
        await browser.close();

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="Offer_${full_name.replace(/\s+/g, '_')}.pdf"`,
        });
        res.send(pdfBuffer);
    } catch (error) {
        console.error("PDF Error:", error);
        res.status(500).json({ error: 'Failed to generate PDF' });
    }
};

module.exports = { generateOffer, getOffers, downloadPdf };