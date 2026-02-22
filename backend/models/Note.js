/**
 * Note model - markdown-based documentation notes per user.
 * Organized by category for the docs platform.
 */
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for listing by user and category
noteSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Note', noteSchema);
