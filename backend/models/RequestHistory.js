/**
 * RequestHistory model - stores API request history per user.
 * Used for curl/API testing feature.
 */
const mongoose = require('mongoose');

const requestHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    method: {
      type: String,
      required: true,
      uppercase: true,
      enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
    },
    headers: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    body: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    // Snapshot of response for history display
    statusCode: { type: Number },
    responseTimeMs: { type: Number },
    responsePreview: { type: String }, // truncated response body
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for user's history listing
requestHistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('RequestHistory', requestHistorySchema);
