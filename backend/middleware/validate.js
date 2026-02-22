/**
 * Validation middleware using express-validator.
 * Sanitizes and validates request body to prevent injection and bad data.
 */
const { validationResult } = require('express-validator');

/**
 * Runs validation result; if errors, responds 400 with error list.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, msg: e.msg })),
    });
  }
  next();
};

module.exports = { validate };
