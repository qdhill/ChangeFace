const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasksController');

router.get('/', tasksController.getAll);
router.get('/new', tasksController.getNewForm);
router.post('/', tasksController.create);
router.get('/:id', tasksController.getById);
router.get('/:id/edit', tasksController.getEditForm);
router.post('/:id/edit', tasksController.update);
router.post('/:id/delete', tasksController.remove);

module.exports = router;
