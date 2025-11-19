const dataService = require('../services/dataService');

exports.getAll = async (req, res, next) => {
  try {
    const customers = await dataService.getAll('customers');
    res.render('customers/list', {
      title: 'Customers - YHZ CRM',
      customers,
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const customer = await dataService.getById('customers', req.params.id);
    if (!customer) {
      req.flash('error_msg', 'Customer not found');
      return res.redirect('/customers');
    }

    const interactions = await dataService.getAll('interactions');
    const customerInteractions = interactions.filter(
      (i) => i.customerId === req.params.id
    );

    const tasks = await dataService.getAll('tasks');
    const customerTasks = tasks.filter((t) => t.customerId === req.params.id);

    res.render('customers/view', {
      title: `${customer.name} - YHZ CRM`,
      customer,
      interactions: customerInteractions,
      tasks: customerTasks,
    });
  } catch (error) {
    next(error);
  }
};

exports.getNewForm = (req, res) => {
  res.render('customers/form', {
    title: 'New Customer - YHZ CRM',
    customer: null,
  });
};

exports.create = async (req, res, next) => {
  try {
    const customerData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      company: req.body.company,
      status: req.body.status || 'prospect',
      source: req.body.source || '',
      tags: req.body.tags ? req.body.tags.split(',').map((t) => t.trim()) : [],
      notes: req.body.notes || '',
    };

    await dataService.create('customers', customerData);
    req.flash('success_msg', 'Customer created successfully');
    res.redirect('/customers');
  } catch (error) {
    req.flash('error_msg', `Error creating customer: ${error.message}`);
    res.redirect('/customers/new');
  }
};

exports.getEditForm = async (req, res, next) => {
  try {
    const customer = await dataService.getById('customers', req.params.id);
    if (!customer) {
      req.flash('error_msg', 'Customer not found');
      return res.redirect('/customers');
    }

    res.render('customers/form', {
      title: `Edit ${customer.name} - YHZ CRM`,
      customer,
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
      phone: req.body.phone,
      company: req.body.company,
      status: req.body.status,
      source: req.body.source,
      tags: req.body.tags ? req.body.tags.split(',').map((t) => t.trim()) : [],
      notes: req.body.notes || '',
    };

    await dataService.update('customers', req.params.id, updates);
    req.flash('success_msg', 'Customer updated successfully');
    res.redirect(`/customers/${req.params.id}`);
  } catch (error) {
    req.flash('error_msg', `Error updating customer: ${error.message}`);
    res.redirect(`/customers/${req.params.id}/edit`);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await dataService.remove('customers', req.params.id);
    req.flash('success_msg', 'Customer deleted successfully');
    res.redirect('/customers');
  } catch (error) {
    req.flash('error_msg', `Error deleting customer: ${error.message}`);
    res.redirect('/customers');
  }
};
