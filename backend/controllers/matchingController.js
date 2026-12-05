const Profile = require("../models/Profile");
const Startup = require("../models/Startup");

const matchFounders = require(
  "../services/matchingService"
);

exports.getMatches = async (req, res) => {
  try {
    const userId = req.user.userId;

    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Limit must be between 1 and 100"
      });
    }

    // Find logged-in candidate's profile
    const profile = await Profile.findOne({
      userId
    }).lean();

    if (!profile) {
      return res.status(404).json({
        message: "Please complete your profile first"
      });
    }

    if (
      !profile.skills.length &&
      !profile.preferredRole &&
      !profile.interests.length &&
      !profile.education.length &&
      !profile.experience &&
      !profile.previousCompanies.length
    ) {
      return res.status(400).json({
        message: "Add professional details to your profile"
      });
    }

    // Get startup database
    const startups = await Startup.find()
      .sort({ companyName: 1 })
      .limit(1000)
      .lean();

    if (!startups.length) {
      return res.status(200).json({
        total: 0,
        recommendations: []
      });
    }

    // Prepare candidate data for Python
    const candidateData = {
      fullName: profile.fullName,
      skills: profile.skills,
      education: profile.education,
      experience: profile.experience,
      previousCompanies: profile.previousCompanies,
      interests: profile.interests,
      preferredRole: profile.preferredRole
    };

    // Prepare startup and founder data
    const startupData = startups.map(startup => ({
      id: startup._id.toString(),

      companyName: startup.companyName,
      description: startup.description,
      industry: startup.industry,
      website: startup.website,
      location: startup.location,

      techStack: startup.techStack,
      relevantRoles: startup.relevantRoles,
      interests: startup.interests,

      founders: startup.founders.map(founder => ({
        id: founder._id.toString(),
        name: founder.name,
        designation: founder.designation,
        education: founder.education,
        experience: founder.experience,
        interests: founder.interests,
        bio: founder.bio
      }))
    }));

    // Send candidate and startups to Python
    const result = await matchFounders(
      candidateData,
      startupData
    );

    res.status(200).json({
      message: "Recommendations generated successfully",
      total: result.total,
      recommendations:
        result.recommendations.slice(0, limit)
    });

  } catch (error) {
    console.error(error.message);

    res.status(error.status || 500).json({
      message: error.status === 503
        ? error.message
        : "Unable to generate recommendations"
    });
  }
};