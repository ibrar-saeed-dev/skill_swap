const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  threadType: {
    type: String,
    required: true,
    enum: ["inquiry", "match"]
  },
  threadId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'threadModel' // Dynamic ref not strictly needed if we don't populate threadId, but standard
  },
  senderId: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
