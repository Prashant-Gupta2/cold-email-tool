const Profile = require("../models/Profile");
const parseResume = require("../utils/resumeParser");
const extractResumeData = require("../utils/extractResumeData");

// Create or update candidate profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const allowedFields = [
      "fullName",
      "education",
      "skills",
      "experience",
      "previousCompanies",
      "interests",
      "preferredRole",
      "location",
      "portfolio",
      "github"
    ];

    const arrayFields = [
      "education",
      "skills",
      "previousCompanies",
      "interests"
    ];

    const profileData = {};

    for (const field of allowedFields) {
      if (req.body[field] === undefined) continue;

      const value = req.body[field];

      if (arrayFields.includes(field)) {
        if (
          !Array.isArray(value) ||
          value.some(item => typeof item !== "string")
        ) {
          return res.status(400).json({
            message: `${field} must be an array of strings`
          });
        }

        profileData[field] = value
          .map(item => item.trim())
          .filter(Boolean);

      } else {
        if (typeof value !== "string") {
          return res.status(400).json({
            message: `${field} must be a string`
          });
        }

        profileData[field] = value.trim();
      }
    }

    if (!profileData.fullName) {
      return res.status(400).json({
        message: "Full name is required"
      });
    }

    const profile = await Profile.findOneAndUpdate(
      { userId },
      {
        $set: profileData,
        $setOnInsert: { userId }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    res.status(200).json({
      message: "Profile saved successfully",
      profile
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to save profile"
    });
  }
};


// Get candidate profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({
      userId: req.user.userId
    });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found"
      });
    }

    res.status(200).json({
      profile
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to fetch profile"
    });
  }
};


// Upload and extract resume data
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF resume"
      });
    }

    // Check PDF file signature
    const signature = req.file.buffer
      .subarray(0, 5)
      .toString();

    if (signature !== "%PDF-") {
      return res.status(400).json({
        message: "Invalid PDF file"
      });
    }

    const resumeText = await parseResume(
      req.file.buffer
    );

    if (!resumeText || !resumeText.trim()) {
      return res.status(422).json({
        message: "Unable to extract text from this PDF"
      });
    }

    const extractedData = extractResumeData(
      resumeText
    );

    res.status(200).json({
      message: "Resume parsed successfully",
      extractedData
    });

  } catch (error) {
    console.error(error.message);

    res.status(422).json({
      message: "Unable to process resume"
    });
  }
};