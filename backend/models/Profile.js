const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    fullName: {
      type: String,
      trim: true,
      required: true
    },

    education: {
      type: [String],
      default: []
    },

    skills: {
      type: [String],
      default: []
    },

    experience: {
      type: String,
      default: ""
    },

    previousCompanies: {
      type: [String],
      default: []
    },

    interests: {
      type: [String],
      default: []
    },

    preferredRole: {
      type: String,
      default: ""
    },

    location: {
      type: String,
      default: ""
    },

    portfolio: {
      type: String,
      default: ""
    },

    github: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Profile", profileSchema);