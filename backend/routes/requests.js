/**
 * Request history routes - list and delete (all protected).
 */
const express = require('express');
const { param } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { list, remove } = require('../controllers/requestsController');

const router = express.Router();

router.use(protect);

router.get('/', list);
router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid request ID')],
  validate,
  remove
);

module.exports = router;
