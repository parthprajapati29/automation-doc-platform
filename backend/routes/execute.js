/**
 * Execute route - run HTTP request (curl-style); protected, saves history per user.
 */
const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { execute } = require('../controllers/executeController');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('url').notEmpty().isString().trim().withMessage('URL required'),
    body('method').optional().isIn(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']),
    body('headers').optional().isObject(),
    body('body').optional(),
    body('saveHistory').optional().isBoolean(),
  ],
  validate,
  execute
);

module.exports = router;
