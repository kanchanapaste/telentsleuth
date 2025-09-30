const mongoose = require("mongoose");

const jobOpeningSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  skillsRequired: {
    type: [String],
    required: true,
  },
  experienceLevel: {
    type: String,
    enum: ["Fresher", "Junior", "Mid", "Senior"],
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auth",
    required: true,
  },
});

const JobOpening = mongoose.model("JobOpening", jobOpeningSchema);

module.exports = JobOpening;
