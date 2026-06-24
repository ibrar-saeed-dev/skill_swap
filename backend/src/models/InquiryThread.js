const mongoose = require('mongoose');

const inquiryThreadSchema = new mongoose.Schema({
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  listingOwnerId: {
    type: String,
    required: true
  },
  askerId: {
    type: String,
    required: true
  }
}, { timestamps: true });

// Ensure an asker can only have ONE inquiry thread per listing
inquiryThreadSchema.index({ listingId: 1, askerId: 1 }, { unique: true });

module.exports = mongoose.model('InquiryThread', inquiryThreadSchema);
