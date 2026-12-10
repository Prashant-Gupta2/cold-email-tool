const Profile = require("../models/Profile");
const Startup = require("../models/Startup");
const { performance } = require("node:perf_hooks");

const matchFounders = require(
  "../services/matchingService"
);

async function recordTiming(res, name, operation) {
  const start = performance.now();
  try {
    return await operation();
  } finally {
    const duration = (performance.now() - start).toFixed(1);
    res.append("Server-Timing", `${name};dur=${duration}`);
  }
}

exports.getMatches = async (req, res) => {
  let profileSummary;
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
    const profile = await recordTiming(res, "profile", () =>
      Profile.findOne({ userId }).lean()
    );

    if (!profile) {
      return res.status(404).json({
        message: "Please complete your profile first"
      });
    }

    profileSummary = {
      fullName: profile.fullName,
      preferredRole: profile.preferredRole,
      skills: profile.skills || []
    };

    if (
      !profile.skills?.length &&
      !profile.preferredRole &&
      !profile.interests?.length &&
      !profile.education?.length &&
      !profile.experience &&
      !profile.previousCompanies?.length
    ) {
      return res.status(400).json({
        profile: profileSummary,
        message: "Add professional details to your profile"
      });
    }

    // Get startup database
    const startups = await recordTiming(res, "startups", () =>
      Startup.find().sort({ companyName: 1 }).limit(1000).lean()
    );

    if (!startups.length) {
      return res.status(200).json({
        profile: profileSummary,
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
    const result = await recordTiming(res, "ranking", () =>
      matchFounders(candidateData, startupData)
    );

    res.status(200).json({
      message: "Recommendations generated successfully",
      profile: profileSummary,
      total: result.total,
      recommendations:
        result.recommendations.slice(0, limit)
    });

  } catch (error) {
    console.error(error.message);

    res.status(error.status || 500).json({
      profile: profileSummary,
      message: error.status === 503
        ? error.message
        : "Unable to generate recommendations"
    });
  }
};
