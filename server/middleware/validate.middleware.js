const { validationResult } = require('express-validator');
const { error } = require('../utils/responseFormatter');

/**
 * Runs after express-validator chains; returns 422 with field errors if any.
 */
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map(e => ({ field: e.path, message: e.msg }));
    return error(res, 'Validation failed', 422, errors);
  }
  next();
};

module.exports = { validate };
