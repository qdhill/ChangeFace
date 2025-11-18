const express = require('express');
const router = express.Router();
const { isAdmin } = require('../middleware/auth');
const { loadUsers, saveUsers, hashPassword } = require('../utils/auth');

// GET users listing (admin only)
router.get('/', isAdmin, function(req, res, next) {
  const data = loadUsers();
  const users = data.users.map(user => ({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  }));
  
  res.render('users/index', { 
    title: 'User Management',
    users: users,
    currentUser: req.session.user,
    error: req.query.error,
    success: req.query.success
  });
});

// GET new user form (admin only)
router.get('/new', isAdmin, function(req, res, next) {
  res.render('users/new', { 
    title: 'Create User',
    error: req.query.error
  });
});

// POST create user (admin only)
router.post('/', isAdmin, function(req, res, next) {
  const { username, email, password, role } = req.body;
  
  if (!username || !email || !password || !role) {
    return res.redirect('/users/new?error=All fields are required');
  }
  
  const data = loadUsers();
  
  // Check if username already exists
  if (data.users.find(u => u.username === username)) {
    return res.redirect('/users/new?error=Username already exists');
  }
  
  // Check if email already exists
  if (data.users.find(u => u.email === email)) {
    return res.redirect('/users/new?error=Email already exists');
  }
  
  // Create new user
  const newUser = {
    id: data.users.length + 1,
    username,
    email,
    password: hashPassword(password),
    role,
    createdAt: new Date().toISOString()
  };
  
  data.users.push(newUser);
  saveUsers(data);
  
  res.redirect('/users?success=User created successfully');
});

// GET edit user form (admin only)
router.get('/:id/edit', isAdmin, function(req, res, next) {
  const data = loadUsers();
  const user = data.users.find(u => u.id === parseInt(req.params.id));
  
  if (!user) {
    return res.redirect('/users?error=User not found');
  }
  
  res.render('users/edit', { 
    title: 'Edit User',
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    },
    error: req.query.error
  });
});

// POST update user (admin only)
router.put('/:id', isAdmin, function(req, res, next) {
  const { username, email, role } = req.body;
  const userId = parseInt(req.params.id);
  
  if (!username || !email || !role) {
    return res.redirect(`/users/${userId}/edit?error=All fields are required`);
  }
  
  const data = loadUsers();
  const userIndex = data.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.redirect('/users?error=User not found');
  }
  
  // Check if username already exists (excluding current user)
  if (data.users.find(u => u.username === username && u.id !== userId)) {
    return res.redirect(`/users/${userId}/edit?error=Username already exists`);
  }
  
  // Check if email already exists (excluding current user)
  if (data.users.find(u => u.email === email && u.id !== userId)) {
    return res.redirect(`/users/${userId}/edit?error=Email already exists`);
  }
  
  // Update user (preserve password and created date)
  data.users[userIndex] = {
    ...data.users[userIndex],
    username,
    email,
    role
  };
  
  saveUsers(data);
  
  res.redirect('/users?success=User updated successfully');
});

// POST delete user (admin only)
router.delete('/:id', isAdmin, function(req, res, next) {
  const userId = parseInt(req.params.id);
  
  // Prevent deletion of self
  if (req.session.user && req.session.user.id === userId) {
    return res.redirect('/users?error=Cannot delete your own account');
  }
  
  const data = loadUsers();
  const userIndex = data.users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.redirect('/users?error=User not found');
  }
  
  data.users.splice(userIndex, 1);
  saveUsers(data);
  
  res.redirect('/users?success=User deleted successfully');
});

module.exports = router;