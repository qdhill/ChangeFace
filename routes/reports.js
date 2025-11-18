const express = require('express');
const router = express.Router();
const { hasRole } = require('../middleware/auth');

// GET reports page (admin and sales only)
router.get('/', hasRole('sales'), function(req, res, next) {
  res.render('reports', { 
    title: 'Reports',
    user: req.session.user
  });
});

module.exports = router;