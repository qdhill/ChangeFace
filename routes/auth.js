const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');

// GET login page
router.get('/login', function(req, res, next) {
  // If already logged in, redirect to home
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  
  res.render('login', { 
    title: 'Login',
    error: req.query.error,
    success: req.query.success
  });
});

// POST login
router.post('/login', function(req, res, next) {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.redirect('/login?error=Please enter username and password');
  }
  
  const user = authenticateUser(username, password);
  
  if (!user) {
    return res.redirect('/login?error=Invalid username or password');
  }
  
  // Create session
  req.session.user = user;
  
  res.redirect('/?success=Login successful');
});

// GET logout
router.get('/logout', function(req, res, next) {
  req.session.destroy(function(err) {
    if (err) {
      return next(err);
    }
    res.redirect('/login?success=You have been logged out');
  });
});

module.exports = router;