const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');

router.get('/', usersController.getAll);
router.get('/new', usersController.getNewForm);
router.post('/', usersController.create);
router.get('/:id', usersController.getById);
router.get('/:id/edit', usersController.getEditForm);
router.post('/:id/edit', usersController.update);
router.post('/:id/delete', usersController.remove);

module.exports = router;
