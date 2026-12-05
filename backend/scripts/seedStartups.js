require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/db");
const Startup = require("../models/Startup");
const startups = require("../data/startups");

const seedStartups = async () => {
  try {
    await connectDB();

    await Startup.init();

    for (const startup of startups) {
      await Startup.updateOne(
        {
          companyName: startup.companyName
        },
        {
          $setOnInsert: startup
        },
        {
          upsert: true,
          runValidators: true
        }
      );

      console.log(
        `${startup.companyName} processed successfully`
      );
    }

    const count = await Startup.countDocuments();

    console.log(`Total startups: ${count}`);

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedStartups();