const express = require('express');
const { getHealth, createLead } = require('../controllers/leadController');

const router = express.Router();

router.get('/health', getHealth);
router.post('/leads', createLead);

module.exports = router;
