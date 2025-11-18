const { loadUsers } = require('../utils/auth');
const bcrypt = require('bcrypt');

// Authentication middleware
function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  res.redirect('/login');
}

// Role-based access control middleware
function hasRole(role) {
  return function(req, res, next) {
    if (!req.session || !req.session.user) {
      return res.redirect('/login');
    }
    
    if (req.session.user.role === role || req.session.user.role === 'admin') {
      return next();
    }
    
    res.status(403).render('error', { 
      message: 'Access denied', 
      error: { status: 403 } 
    });
  };
}

// Admin access middleware
function isAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login');
  }
  
  if (req.session.user.role === 'admin') {
    return next();
  }
  
  res.status(403).render('error', { 
    message: 'Admin access required', 
    error: { status: 403 } 
  });
}

// Authentication helper for login
function authenticateUser(username, password) {
  const data = loadUsers();
  const user = data.users.find(u => u.username === username);
  
  if (!user) {
    return null;
  }
  
  const isPasswordValid = bcrypt.compareSync(password, user.password);
  
  if (!isPasswordValid) {
    return null;
  }
  
  // Return user without password
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

module.exports = {
  isAuthenticated,
  hasRole,
  isAdmin,
  authenticateUser
};