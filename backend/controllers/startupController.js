
const mongoose = require("mongoose");
const Startup = require("../models/Startup");

const {
  getCache,
  setCache
} = require("../utils/cache");


// Cache expiration time in seconds
const CACHE_TTL = {
  STARTUPS: 300,
  STARTUP_DETAILS: 1800,
  INDUSTRIES: 3600,
  FOUNDER: 1800
};


// Get all startups
exports.getStartups = async (req, res) => {
  try {
    const {
      search = "",
      industry = ""
    } = req.query;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    // Validate pagination
    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters"
      });
    }

    // Validate search parameters
    if (
      typeof search !== "string" ||
      typeof industry !== "string" ||
      search.length > 100 ||
      industry.length > 100
    ) {
      return res.status(400).json({
        message: "Invalid search parameters"
      });
    }

    const searchQuery = search.trim();
    const industryQuery = industry.trim();

    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
      return res.status(400).json({
        message: "Invalid page number"
      });
    }

    // Generate unique cache key
    const cacheKey = `startups:list:${JSON.stringify([
      page,
      limit,
      searchQuery,
      industryQuery
    ])}`;

    // Check Redis cache
    const cachedData = await getCache(cacheKey);

    if (cachedData !== null) {
      console.log("Cache HIT:", cacheKey);

      res.set("X-Cache", "HIT");

      return res.status(200).json(cachedData);
    }

    console.log("Cache MISS:", cacheKey);

    // Build MongoDB filter
    const filter = {};

    if (searchQuery) {
      const escapedSearch = searchQuery.replace(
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

    if (industryQuery) {
      filter.industry = industryQuery;
    }

    // Fetch startups and total count
    const [startups, total] = await Promise.all([
      Startup.find(filter)
        .sort({ companyName: 1, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Startup.countDocuments(filter)
    ]);

    const response = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      startups
    };

    // Store response in Redis for 5 minutes
    await setCache(
      cacheKey,
      response,
      CACHE_TTL.STARTUPS
    );

    res.set("X-Cache", "MISS");

    return res.status(200).json(response);

  } catch (error) {
    console.error("Get Startups Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch startups"
    });
  }
};


// Get single startup details
exports.getStartupById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate startup ID
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid startup ID"
      });
    }

    const startupId = id.toLowerCase();

    const cacheKey = `startups:details:${startupId}`;

    // Check Redis cache
    const cachedData = await getCache(cacheKey);

    if (cachedData !== null) {
      console.log("Cache HIT:", cacheKey);

      res.set("X-Cache", "HIT");

      return res.status(200).json(cachedData);
    }

    console.log("Cache MISS:", cacheKey);

    // Fetch startup from MongoDB
    const startup = await Startup.findById(
      startupId
    ).lean();

    if (!startup) {
      return res.status(404).json({
        message: "Startup not found"
      });
    }

    const response = {
      startup
    };

    // Cache startup details for 30 minutes
    await setCache(
      cacheKey,
      response,
      CACHE_TTL.STARTUP_DETAILS
    );

    res.set("X-Cache", "MISS");

    return res.status(200).json(response);

  } catch (error) {
    console.error("Get Startup Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch startup"
    });
  }
};


// Get available industries
exports.getIndustries = async (req, res) => {
  try {
    const cacheKey = "startups:industries";

    // Check Redis cache
    const cachedData = await getCache(cacheKey);

    if (cachedData !== null) {
      console.log("Cache HIT:", cacheKey);

      res.set("X-Cache", "HIT");

      return res.status(200).json(cachedData);
    }

    console.log("Cache MISS:", cacheKey);

    // Fetch unique industries
    const industries = await Startup.distinct(
      "industry"
    );

    const response = {
      industries: industries.sort()
    };

    // Cache industries for 1 hour
    await setCache(
      cacheKey,
      response,
      CACHE_TTL.INDUSTRIES
    );

    res.set("X-Cache", "MISS");

    return res.status(200).json(response);

  } catch (error) {
    console.error("Get Industries Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch industries"
    });
  }
};


// Get individual founder profile
exports.getFounder = async (req, res) => {
  try {
    const { startupId, founderId } = req.params;

    // Validate IDs
    if (
      !mongoose.isObjectIdOrHexString(startupId) ||
      !mongoose.isObjectIdOrHexString(founderId)
    ) {
      return res.status(400).json({
        message: "Invalid ID"
      });
    }

    const normalizedStartupId = startupId.toLowerCase();
    const normalizedFounderId = founderId.toLowerCase();

    const cacheKey =
      `startups:founder:${normalizedStartupId}:${normalizedFounderId}`;

    // Check Redis cache
    const cachedData = await getCache(cacheKey);

    if (cachedData !== null) {
      console.log("Cache HIT:", cacheKey);

      res.set("X-Cache", "HIT");

      return res.status(200).json(cachedData);
    }

    console.log("Cache MISS:", cacheKey);

    // Fetch startup from MongoDB
    const startup = await Startup.findById(
      normalizedStartupId
    );

    if (!startup) {
      return res.status(404).json({
        message: "Startup not found"
      });
    }

    // Find founder inside startup document
    const founder = startup.founders.id(
      normalizedFounderId
    );

    if (!founder) {
      return res.status(404).json({
        message: "Founder not found"
      });
    }

    const response = {
      company: {
        id: startup._id,
        companyName: startup.companyName,
        industry: startup.industry,
        website: startup.website,
        description: startup.description
      },

      founder
    };

    // Cache founder profile for 30 minutes
    await setCache(
      cacheKey,
      response,
      CACHE_TTL.FOUNDER
    );

    res.set("X-Cache", "MISS");

    return res.status(200).json(response);

  } catch (error) {
    console.error("Get Founder Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch founder"
    });
  }
};
