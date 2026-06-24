const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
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
  fromUserId: {
    type: String,
    required: true
  },
  skillOffered: {
    skillName: {
      type: String,
      required: [
        function() { return this.listingType === 'barter'; },
        'skillOffered.skillName is required for barter offers'
      ]
    },
    yearsOfExperience: {
      type: Number,
      required: [
        function() { return this.listingType === 'barter'; },
        'skillOffered.yearsOfExperience is required for barter offers'
      ],
      min: 0
    },
    proficiencyLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      required: [
        function() { return this.listingType === 'barter'; },
        'skillOffered.proficiencyLevel is required for barter offers'
      ]
    },
    portfolioLinks: { type: [String], default: [] },
    experienceDetails: { type: String }
  },
  proposedRate: {
    type: Number,
    min: 0
  },
  message: {
    type: String
  },
  status: {
    type: String,
    required: true,
    default: "pending",
    enum: ["pending", "accepted", "rejected"]
  }
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);
