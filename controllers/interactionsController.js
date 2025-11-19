const dataService = require('../services/dataService');

exports.getAll = async (req, res, next) => {
  try {
    const interactions = await dataService.getAll('interactions');
    const customers = await dataService.getAll('customers');

    const interactionsWithCustomers = interactions.map((interaction) => {
      const customer = customers.find((c) => c.id === interaction.customerId);
      return {
        ...interaction,
        customerName: customer ? customer.name : 'Unknown',
      };
    });

    res.render('interactions/list', {
      title: 'Interactions - YHZ CRM',
      interactions: interactionsWithCustomers,
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const interaction = await dataService.getById('interactions', req.params.id);
    if (!interaction) {
      req.flash('error_msg', 'Interaction not found');
      return res.redirect('/interactions');
    }

    const customer = await dataService.getById(
      'customers',
      interaction.customerId
    );

    res.render('interactions/view', {
      title: 'Interaction Details - YHZ CRM',
      interaction,
      customer,
    });
  } catch (error) {
    next(error);
  }
};

exports.getNewForm = async (req, res, next) => {
  try {
    const customers = await dataService.getAll('customers');
    res.render('interactions/form', {
      title: 'New Interaction - YHZ CRM',
      interaction: null,
      customers,
    });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const interactionData = {
      customerId: req.body.customerId,
      type: req.body.type,
      date: req.body.date,
      duration: req.body.duration || '',
      outcome: req.body.outcome || '',
      notes: req.body.notes || '',
    };

    await dataService.create('interactions', interactionData);
    req.flash('success_msg', 'Interaction created successfully');
    res.redirect('/interactions');
  } catch (error) {
    req.flash('error_msg', `Error creating interaction: ${error.message}`);
    res.redirect('/interactions/new');
  }
};

exports.getEditForm = async (req, res, next) => {
  try {
    const interaction = await dataService.getById('interactions', req.params.id);
    if (!interaction) {
      req.flash('error_msg', 'Interaction not found');
      return res.redirect('/interactions');
    }

    const customers = await dataService.getAll('customers');

    res.render('interactions/form', {
      title: 'Edit Interaction - YHZ CRM',
      interaction,
      customers,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updates = {
      customerId: req.body.customerId,
      type: req.body.type,
      date: req.body.date,
      duration: req.body.duration || '',
      outcome: req.body.outcome || '',
      notes: req.body.notes || '',
    };

    await dataService.update('interactions', req.params.id, updates);
    req.flash('success_msg', 'Interaction updated successfully');
    res.redirect(`/interactions/${req.params.id}`);
  } catch (error) {
    req.flash('error_msg', `Error updating interaction: ${error.message}`);
    res.redirect(`/interactions/${req.params.id}/edit`);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await dataService.remove('interactions', req.params.id);
    req.flash('success_msg', 'Interaction deleted successfully');
    res.redirect('/interactions');
  } catch (error) {
    req.flash('error_msg', `Error deleting interaction: ${error.message}`);
    res.redirect('/interactions');
  }
};
