const axios = require("axios");

const sendTestEmail = async (subject, emailBody) => {
  if (
    !process.env.BREVO_API_KEY ||
    !process.env.BREVO_SENDER_EMAIL ||
    !process.env.TEST_EMAIL
  ) {
    throw new Error("Brevo configuration is missing");
  }

  const response = await axios.post(
    "https://api.brevo.com/v3/smtp/email",
    {
      sender: {
        name: process.env.BREVO_SENDER_NAME || "Startup Connect",
        email: process.env.BREVO_SENDER_EMAIL
      },

      to: [
        {
          email: process.env.TEST_EMAIL
        }
      ],

      replyTo: {
        email: process.env.BREVO_SENDER_EMAIL
      },

      subject: `[TEST] ${subject}`,

      textContent: emailBody
    },
    {
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
        accept: "application/json"
      },

      timeout: 20000
    }
  );

  return response.data;
};

module.exports = sendTestEmail;