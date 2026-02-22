/**
 * Request history controller - list and delete saved requests.
 */
const RequestHistory = require('../models/RequestHistory');

/**
 * GET /api/requests - list current user's request history (newest first).
 */
exports.list = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const history = await RequestHistory.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json(history);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/requests/:id - delete one history entry.
 */
exports.remove = async (req, res, next) => {
  try {
    const doc = await RequestHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!doc) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};
