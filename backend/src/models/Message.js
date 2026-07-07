const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  threadType: {
    type: String,
    required: true,
    enum: ["inquiry", "match"]
  },
  threadModel: {
    type: String,
    required: true,
    enum: ["InquiryThread", "Match"]
  },
  threadId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'threadModel'
  },
  senderId: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ["text", "file"],
    default: "text"
  },
  text: {
    type: String,
    required: function() {
      return this.type === 'text';
    }
  },
  fileUrl: {
    type: String
  },
  fileType: {
    type: String,
    enum: ["image", "video", "audio", "raw"]
  },
  fileName: {
    type: String
  },
  fileSize: {
    type: Number
  }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
