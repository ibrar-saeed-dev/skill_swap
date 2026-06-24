const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  listingType: {
    type: String,
    required: true,
    enum: ["barter", "paid", "job"]
  },
  offerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer',
    required: true
  },
  participants: {
    type: [String],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
