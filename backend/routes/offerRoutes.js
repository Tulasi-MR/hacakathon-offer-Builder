const express = require('express');
const router = express.Router();
const { generateOffer, getOffers, downloadPdf } = require('../controllers/offerController');

router.post('/', generateOffer);
router.get('/', getOffers);
router.get('/:id/pdf', downloadPdf); // The new PDF route!

module.exports = router;