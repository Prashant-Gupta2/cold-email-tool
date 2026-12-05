const mongoose = require("mongoose");

const founderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  designation: {
    type: String,
    default: "Co-Founder"
  },

  education: {
    type: [String],
    default: []
  },

  experience: {
    type: [String],
    default: []
  },

  interests: {
    type: [String],
    default: []
  },

  bio: {
    type: String,
    default: ""
  },

  profileUrl: {
    type: String,
    default: ""
  }
});

const startupSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    industry: {
      type: String,
      required: true
    },

    location: {
      type: String,
      default: ""
    },

    website: {
      type: String,
      required: true
    },

    foundedYear: {
      type: Number
    },

    founders: {
      type: [founderSchema],
      default: []
    },

    techStack: {
      type: [String],
      default: []
    },

    relevantRoles: {
      type: [String],
      default: []
    },

    interests: {
      type: [String],
      default: []
    },

    businessContact: {
      type: String,
      default: ""
    },

    contactStatus: {
      type: String,
      enum: [
        "unknown",
        "publicly-listed",
        "verified",
        "invalid"
      ],
      default: "unknown"
    },

    sourceURL: {
      type: String,
      required: true
    },

    lastVerifiedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

startupSchema.index({ industry: 1 });

module.exports = mongoose.model(
  "Startup",
  startupSchema
);