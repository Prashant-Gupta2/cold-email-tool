const mongoose = require("mongoose");

const outreachSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    startupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Startup",
      required: true
    },

    founderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },

    founderName: {
      type: String,
      required: true
    },

    companyName: {
      type: String,
      required: true
    },

    subject: {
      type: String,
      required: true,
      maxlength: 200
    },

    emailBody: {
      type: String,
      required: true,
      maxlength: 10000
    },

    status: {
      type: String,
      enum: ["draft", "sending", "sent", "failed"],
      default: "draft"
    },

    testRecipient: {
      type: String,
      default: ""
    },

    messageId: {
      type: String,
      default: ""
    },

    sentAt: {
      type: Date,
      default: null
    },

    failureReason: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

outreachSchema.index({
  userId: 1,
  createdAt: -1
});

module.exports = mongoose.model(
  "Outreach",
  outreachSchema
);