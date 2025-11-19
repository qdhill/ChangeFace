const dataService = require('../services/dataService');

exports.getDashboard = async (req, res, next) => {
  try {
    const customers = await dataService.getAll('customers');
    const interactions = await dataService.getAll('interactions');
    const tasks = await dataService.getAll('tasks');
    const users = await dataService.getAll('users');

    const stats = {
      totalCustomers: customers.length,
      activeCustomers: customers.filter((c) => c.status === 'active').length,
      totalInteractions: interactions.length,
      pendingTasks: tasks.filter((t) => t.status === 'pending').length,
      totalUsers: users.length,
    };

    const recentInteractions = interactions
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    const upcomingTasks = tasks
      .filter((t) => t.status === 'pending')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    res.render('index', {
      title: 'Dashboard - YHZ CRM',
      stats,
      recentInteractions,
      upcomingTasks,
      customers,
    });
  } catch (error) {
    next(error);
  }
};
