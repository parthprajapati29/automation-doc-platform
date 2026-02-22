/**
 * Notes controller - CRUD for markdown notes per user.
 */
const Note = require('../models/Note');

/**
 * GET /api/notes - list user's notes (optional ?category= & ?q= search).
 */
exports.list = async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (q && q.trim()) {
      const search = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { content: new RegExp(search, 'i') },
      ];
    }
    const notes = await Note.find(filter).sort({ updatedAt: -1 }).lean();
    res.json(notes);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/notes/categories - list distinct categories for user.
 */
exports.categories = async (req, res, next) => {
  try {
    const categories = await Note.distinct('category', { user: req.user._id });
    res.json(categories.sort());
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/notes/:id - get one note.
 */
exports.getOne = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/notes - create note.
 */
exports.create = async (req, res, next) => {
  try {
    const note = await Note.create({
      user: req.user._id,
      title: req.body.title || 'Untitled',
      content: req.body.content || '',
      category: req.body.category || 'General',
    });
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notes/:id - update note.
 */
exports.update = async (req, res, next) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/notes/:id - delete note.
 */
exports.remove = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
};
