const dataService = require('../services/dataService');

exports.getAll = async (req, res, next) => {
  try {
    const tasks = await dataService.getAll('tasks');
    const customers = await dataService.getAll('customers');

    const tasksWithCustomers = tasks.map((task) => {
      const customer = customers.find((c) => c.id === task.customerId);
      return {
        ...task,
        customerName: customer ? customer.name : 'Unknown',
      };
    });

    res.render('tasks/list', {
      title: 'Tasks - YHZ CRM',
      tasks: tasksWithCustomers,
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const task = await dataService.getById('tasks', req.params.id);
    if (!task) {
      req.flash('error_msg', 'Task not found');
      return res.redirect('/tasks');
    }

    const customer = await dataService.getById('customers', task.customerId);

    res.render('tasks/view', {
      title: 'Task Details - YHZ CRM',
      task,
      customer,
    });
  } catch (error) {
    next(error);
  }
};

exports.getNewForm = async (req, res, next) => {
  try {
    const customers = await dataService.getAll('customers');
    res.render('tasks/form', {
      title: 'New Task - YHZ CRM',
      task: null,
      customers,
    });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const taskData = {
      title: req.body.title,
      customerId: req.body.customerId,
      dueDate: req.body.dueDate,
      status: req.body.status || 'pending',
      priority: req.body.priority || 'medium',
      assignedTo: req.body.assignedTo || '',
      description: req.body.description || '',
    };

    await dataService.create('tasks', taskData);
    req.flash('success_msg', 'Task created successfully');
    res.redirect('/tasks');
  } catch (error) {
    req.flash('error_msg', `Error creating task: ${error.message}`);
    res.redirect('/tasks/new');
  }
};

exports.getEditForm = async (req, res, next) => {
  try {
    const task = await dataService.getById('tasks', req.params.id);
    if (!task) {
      req.flash('error_msg', 'Task not found');
      return res.redirect('/tasks');
    }

    const customers = await dataService.getAll('customers');

    res.render('tasks/form', {
      title: 'Edit Task - YHZ CRM',
      task,
      customers,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updates = {
      title: req.body.title,
      customerId: req.body.customerId,
      dueDate: req.body.dueDate,
      status: req.body.status,
      priority: req.body.priority,
      assignedTo: req.body.assignedTo || '',
      description: req.body.description || '',
    };

    await dataService.update('tasks', req.params.id, updates);
    req.flash('success_msg', 'Task updated successfully');
    res.redirect(`/tasks/${req.params.id}`);
  } catch (error) {
    req.flash('error_msg', `Error updating task: ${error.message}`);
    res.redirect(`/tasks/${req.params.id}/edit`);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await dataService.remove('tasks', req.params.id);
    req.flash('success_msg', 'Task deleted successfully');
    res.redirect('/tasks');
  } catch (error) {
    req.flash('error_msg', `Error deleting task: ${error.message}`);
    res.redirect('/tasks');
  }
};
