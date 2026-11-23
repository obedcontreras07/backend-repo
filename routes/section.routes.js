const express = require('express');
const sectionController = require('../controllers/section.controller');

const router = express.Router();
router.get('/', sectionController.listar);
module.exports = router;
