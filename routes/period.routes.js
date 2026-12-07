const express = require('express');
const Period = require('../models/Period');

const router = express.Router();

router.get('/active', async (req, res) => {
  try {
    const period = await Period.findOne({ status: 'open' }).sort({ updatedAt: -1 });
    if (!period) {
      return res.status(404).json({ success: false, message: 'No hay un período académico abierto actualmente' });
    }
    return res.json({ success: true, data: period });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error al consultar el período activo' });
  }
});

module.exports = router;
