const nodemailer = require("nodemailer");

const sendTestEmail = async (subject, emailBody) => {

  if (
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS ||
    !process.env.TEST_EMAIL
  ) {
    throw new Error("SMTP configuration is missing");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_USER,

    // Only send to configured test email
    to: process.env.TEST_EMAIL,

    subject: `[TEST] ${subject}`,

    text: emailBody
  });
   console.log("Sender:", info.envelope.from);
console.log("Recipient:", info.envelope.to);
console.log("Accepted:", info.accepted);
console.log("Rejected:", info.rejected);
console.log("Message ID:", info.messageId);
  return info;
};

module.exports = sendTestEmail;