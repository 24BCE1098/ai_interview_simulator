const mongoose = require("mongoose");

const interviewSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    role: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      required: true,
    },
    rounds: {
      type: [String],
      required: true,
    },
    transcript: [
      {
        question: String,
        answer: String,
      },
    ],
    scores: {
      confidenceScore: { type: Number, default: 0 },
      technicalScore: { type: Number, default: 0 },
      communicationScore: { type: Number, default: 0 },
      vocabularyScore: { type: Number, default: 0 },
      relevanceScore: { type: Number, default: 0 },
      overallScore: { type: Number, default: 0 },
    },
    feedback: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model("Interview", interviewSchema);

module.exports = Interview;
