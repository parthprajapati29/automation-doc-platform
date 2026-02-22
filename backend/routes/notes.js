/**
 * Notes routes - all protected; CRUD + categories + list.
 */
const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  list,
  categories,
  getOne,
  create,
  update,
  remove,
} = require('../controllers/notesController');

const router = express.Router();

router.use(protect);

router.get('/', list);
router.get('/categories', categories);
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid note ID')],
  validate,
  getOne
);
router.post(
  '/',
  [
    body('title').optional().trim().isString(),
    body('content').optional().isString(),
    body('category').optional().trim().isString(),
  ],
  validate,
  create
);
router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid note ID'),
    body('title').optional().trim().isString(),
    body('content').optional().isString(),
    body('category').optional().trim().isString(),
  ],
  validate,
  update
);
router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid note ID')],
  validate,
  remove
);

module.exports = router;
