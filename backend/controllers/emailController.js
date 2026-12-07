const mongoose = require("mongoose");

const Profile = require("../models/Profile");
const Startup = require("../models/Startup");
const Outreach = require("../models/Outreach");
const User = require("../models/User");

const generateEmail = require("../utils/generateEmail");
const sendTestEmail = require("../services/emailService");

exports.generateColdEmail = async (req, res) => {
  try {
    const { startupId, founderId } = req.body;
    const userId = req.user.userId;

    if (
      !mongoose.isObjectIdOrHexString(startupId) ||
      !mongoose.isObjectIdOrHexString(founderId)
    ) {
      return res.status(400).json({
        message: "Invalid startup or founder ID"
      });
    }

    const [profile, startup] = await Promise.all([
      Profile.findOne({ userId }),
      Startup.findById(startupId)
    ]);

    if (!profile) {
      return res.status(404).json({
        message: "Please complete your profile first"
      });
    }

    if (!startup) {
      return res.status(404).json({
        message: "Startup not found"
      });
    }

    const founder = startup.founders.id(founderId);

    if (!founder) {
      return res.status(404).json({
        message: "Founder not found"
      });
    }

    // Generate personalized content
    const generated = generateEmail(
      profile,
      startup,
      founder
    );

    // Save generated email as draft
    const outreach = await Outreach.create({
      userId,
      startupId,
      founderId,

      founderName: founder.name,
      companyName: startup.companyName,

      subject: generated.subject,
      emailBody: generated.emailBody,

      status: "draft"
    });

    res.status(201).json({
      message: "Cold email generated successfully",

      outreach,

      personalization: {
        commonSkills: generated.commonSkills,
        commonEducation: generated.commonEducation,
        commonInterests: generated.commonInterests
      }
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to generate cold email"
    });
  }
};
exports.updateEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const { subject, emailBody } = req.body;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid email ID"
      });
    }

    if (
      typeof subject !== "string" ||
      typeof emailBody !== "string" ||
      !subject.trim() ||
      !emailBody.trim() ||
      subject.length > 200 ||
      emailBody.length > 10000
    ) {
      return res.status(400).json({
        message: "Valid subject and email body are required"
      });
    }

    const outreach = await Outreach.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.userId,
        status: { $in: ["draft", "failed"] }
      },
      {
        $set: {
          subject: subject.trim(),
          emailBody: emailBody.trim(),
          status: "draft",
          failureReason: ""
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!outreach) {
      return res.status(404).json({
        message: "Editable draft not found"
      });
    }

    res.status(200).json({
      message: "Email updated successfully",
      outreach
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to update email"
    });
  }
};
exports.sendEmail = async (req, res) => {

  let outreach;

  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid email ID"
      });
    }

    // Only allow the project owner to send real test emails
    const user = await User.findById(req.user.userId);

    if (
      !user ||
      user.email !== process.env.DEMO_OWNER_EMAIL
        ?.trim().toLowerCase()
    ) {
      return res.status(403).json({
        message: "Test sending is restricted to the demo owner"
      });
    }

    // Atomically claim the draft for sending
    outreach = await Outreach.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.userId,
        status: "draft"
      },
      {
        $set: {
          status: "sending"
        }
      },
      {
      returnDocument: "after"
     }
    );

    if (!outreach) {
      return res.status(409).json({
        message: "Draft unavailable or already sent"
      });
    }

    let info;

    try {
      info = await sendTestEmail(
        outreach.subject,
        outreach.emailBody
      );

    } catch (error) {

      await Outreach.updateOne(
        { _id: outreach._id },
        {
          $set: {
            status: "failed",
            failureReason: "Email API sending failed"
          }
        }
      );

console.error("Brevo Error:", {
  status: error.response?.status,
  code: error.response?.data?.code,
  message: error.response?.data?.message || error.message
});
      return res.status(502).json({
        message: "Test email sending failed"
      });
    }

    outreach.status = "sent";
    outreach.messageId = info.messageId;
    outreach.testRecipient = process.env.TEST_EMAIL;
    outreach.sentAt = new Date();
    outreach.failureReason = "";

    await outreach.save();

    res.status(200).json({
      message: "Test email sent successfully",
      outreach
    });

  } catch (error) {
    console.error(
    "Brevo Error:",
    error.response?.data?.message || error.message
   );

    res.status(500).json({
      message: "Unable to complete email operation"
    });
  }
};
// get outreach history
exports.getEmailHistory = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { status } = req.query;

    const filter = { userId };

    if (status) {
      const allowedStatuses = [
        "draft",
        "sending",
        "sent",
        "failed"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      filter.status = status;
    }

    const [outreach, stats] = await Promise.all([

      req.query.summaryOnly === "true"
        ? []
        : Outreach.find(filter)
            .sort({ createdAt: -1 })
            .limit(100)
            .lean(),

      Outreach.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(userId)
          }
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const summary = {
      draft: 0,
      sending: 0,
      sent: 0,
      failed: 0
    };

    for (const item of stats) {
      summary[item._id] = item.count;
    }

    res.status(200).json({
      total: Object.values(summary)
        .reduce((sum, count) => sum + count, 0),

      summary,

      outreach
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch outreach history"
    });
  }
};
// get individual by id
exports.getEmailById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid email ID"
      });
    }

    const outreach = await Outreach.findOne({
      _id: id,
      userId: req.user.userId
    });

    if (!outreach) {
      return res.status(404).json({
        message: "Email not found"
      });
    }

    res.status(200).json({
      outreach
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch email"
    });
  }
};

exports.deleteEmail = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid email ID"
      });
    }

    const outreach = await Outreach.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
      status: { $in: ["draft", "failed"] }
    });

    if (!outreach) {
      return res.status(404).json({
        message: "Deletable email not found"
      });
    }

    res.status(200).json({
      message: "Email deleted successfully"
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to delete email"
    });
  }
};
