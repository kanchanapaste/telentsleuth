const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    jobOpening: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobOpening",
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auth",
      required: true,
    },
    resume: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Applied", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    fitScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    socialMediaLinks: {
      linkedin: { type: String, default: null },
      github: { type: String, default: null },
    },
    summary: {
      type: String,
    },
    candidateDetails: {
      type: String,
    },
  },
  { timestamps: true }
);

const ApplicationModel = mongoose.model("Application", applicationSchema);
module.exports = ApplicationModel;
