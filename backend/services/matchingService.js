const axios = require("axios");

const matchFounders = async (candidate, startups) => {
  try {
    const response = await axios.post(
      `${process.env.ML_SERVICE_URL}/match`,
      {
        candidate,
        startups
      },
      {
        timeout: 90000
      }
    );

    return response.data;

  } catch (error) {
    console.error("ML Service Error:", error.message);

    const serviceError = new Error(
      "Matching service is currently unavailable"
    );

    serviceError.status = 503;

    throw serviceError;
  }
};

module.exports = matchFounders;