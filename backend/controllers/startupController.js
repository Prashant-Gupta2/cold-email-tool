const mongoose = require("mongoose");
const Startup = require("../models/Startup");

// Get all startups
exports.getStartups = async (req, res) => {
  try {
    const {
      search = "",
      industry = ""
    } = req.query;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters"
      });
    }

    if (
      typeof search !== "string" ||
      typeof industry !== "string" ||
      search.length > 100
    ) {
      return res.status(400).json({
        message: "Invalid search parameters"
      });
    }

    const skip = (page - 1) * limit;

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const pattern = new RegExp(
        escapedSearch,
        "i"
      );

      filter.$or = [
        { companyName: pattern },
        { description: pattern },
        { industry: pattern },
        { techStack: pattern },
        { relevantRoles: pattern },
        { "founders.name": pattern }
      ];
    }

    if (industry.trim()) {
      filter.industry = industry.trim();
    }

    const [startups, total] = await Promise.all([
      Startup.find(filter)
        .sort({ companyName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Startup.countDocuments(filter)
    ]);

    res.status(200).json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      startups
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch startups"
    });
  }
};


// Get single startup details
exports.getStartupById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid startup ID"
      });
    }

    const startup = await Startup.findById(id);

    if (!startup) {
      return res.status(404).json({
        message: "Startup not found"
      });
    }

    res.status(200).json({
      startup
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch startup"
    });
  }
};


// Get available industries
exports.getIndustries = async (req, res) => {
  try {
    const industries = await Startup.distinct(
      "industry"
    );

    res.status(200).json({
      industries: industries.sort()
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch industries"
    });
  }
};


// Get individual founder profile
exports.getFounder = async (req, res) => {
  try {
    const { startupId, founderId } = req.params;

    if (
      !mongoose.isObjectIdOrHexString(startupId) ||
      !mongoose.isObjectIdOrHexString(founderId)
    ) {
      return res.status(400).json({
        message: "Invalid ID"
      });
    }

    const startup = await Startup.findById(
      startupId
    );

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

    res.status(200).json({
      company: {
        id: startup._id,
        companyName: startup.companyName,
        industry: startup.industry,
        website: startup.website,
        description: startup.description
      },

      founder
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch founder"
    });
  }
};