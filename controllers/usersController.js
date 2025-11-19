const dataService = require('../services/dataService');

exports.getAll = async (req, res, next) => {
  try {
    const users = await dataService.getAll('users');
    res.render('users/list', {
      title: 'Users - YHZ CRM',
      users,
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const user = await dataService.getById('users', req.params.id);
    if (!user) {
      req.flash('error_msg', 'User not found');
      return res.redirect('/users');
    }

    res.render('users/view', {
      title: `${user.name} - YHZ CRM`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

exports.getNewForm = (req, res) => {
  res.render('users/form', {
    title: 'New User - YHZ CRM',
    user: null,
  });
};

exports.create = async (req, res, next) => {
  try {
    const userData = {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role || 'user',
      phone: req.body.phone || '',
      department: req.body.department || '',
    };

    await dataService.create('users', userData);
    req.flash('success_msg', 'User created successfully');
    res.redirect('/users');
  } catch (error) {
    req.flash('error_msg', `Error creating user: ${error.message}`);
    res.redirect('/users/new');
  }
};

exports.getEditForm = async (req, res, next) => {
  try {
    const user = await dataService.getById('users', req.params.id);
    if (!user) {
      req.flash('error_msg', 'User not found');
      return res.redirect('/users');
    }

    res.render('users/form', {
      title: `Edit ${user.name} - YHZ CRM`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updates = {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      phone: req.body.phone || '',
      department: req.body.department || '',
    };

    await dataService.update('users', req.params.id, updates);
    req.flash('success_msg', 'User updated successfully');
    res.redirect(`/users/${req.params.id}`);
  } catch (error) {
    req.flash('error_msg', `Error updating user: ${error.message}`);
    res.redirect(`/users/${req.params.id}/edit`);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await dataService.remove('users', req.params.id);
    req.flash('success_msg', 'User deleted successfully');
    res.redirect('/users');
  } catch (error) {
    req.flash('error_msg', `Error deleting user: ${error.message}`);
    res.redirect('/users');
  }
};
