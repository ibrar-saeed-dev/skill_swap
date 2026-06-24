const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  ownerId: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ["barter", "paid", "job"]
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  skillOffered: {
    skillName: { 
      type: String, 
      required: [
        function() { return this.type === 'barter' || this.type === 'paid'; },
        'skillOffered.skillName is required for barter and paid listings'
      ] 
    },
    yearsOfExperience: { 
      type: Number, 
      min: 0,
      required: [
        function() { return this.type === 'barter' || this.type === 'paid'; },
        'skillOffered.yearsOfExperience is required for barter and paid listings'
      ] 
    },
    proficiencyLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      required: [
        function() { return this.type === 'barter' || this.type === 'paid'; },
        'skillOffered.proficiencyLevel is required for barter and paid listings'
      ]
    },
    portfolioLinks: { type: [String], default: [] },
    experienceDetails: { type: String }
  },
  skillWanted: {
    skillName: { 
      type: String,
      required: [
        function() { return this.type === 'barter'; },
        'skillWanted.skillName is required for barter listings'
      ]
    },
    notes: { type: String }
  },
  price: {
    type: Number,
    min: 0,
    required: [
      function() { return this.type === 'paid'; },
      'price is required for paid listings'
    ]
  },
  duration: {
    type: String,
    required: [
      function() { return this.type === 'paid'; },
      'duration is required for paid listings'
    ]
  },
  syllabus: {
    type: String
  },
  skillNeeded: {
    skillName: {
      type: String,
      required: [
        function() { return this.type === 'job'; },
        'skillNeeded.skillName is required for job listings'
      ]
    },
    experienceLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"]
    },
    notes: { type: String }
  },
  budget: {
    type: Number,
    min: 0,
    required: [
      function() { return this.type === 'job'; },
      'budget is required for job listings'
    ]
  },
  positionsAvailable: {
    type: Number,
    min: 1,
    required: [
      function() { return this.type === 'job'; },
      'positionsAvailable is required for job listings'
    ]
  },
  positionsFilled: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    required: true,
    default: "open",
    enum: ["open", "matched", "closed"]
  }
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);
