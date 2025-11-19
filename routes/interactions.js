const express = require('express');
const router = express.Router();
const interactionsController = require('../controllers/interactionsController');

router.get('/', interactionsController.getAll);
router.get('/new', interactionsController.getNewForm);
router.post('/', interactionsController.create);
router.get('/:id', interactionsController.getById);
router.get('/:id/edit', interactionsController.getEditForm);
router.post('/:id/edit', interactionsController.update);
router.post('/:id/delete', interactionsController.remove);

module.exports = router;
