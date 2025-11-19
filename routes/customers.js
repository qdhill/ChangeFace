const express = require('express');
const router = express.Router();
const customersController = require('../controllers/customersController');

router.get('/', customersController.getAll);
router.get('/new', customersController.getNewForm);
router.post('/', customersController.create);
router.get('/:id', customersController.getById);
router.get('/:id/edit', customersController.getEditForm);
router.post('/:id/edit', customersController.update);
router.post('/:id/delete', customersController.remove);

module.exports = router;
