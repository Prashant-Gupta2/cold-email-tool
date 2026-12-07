require("dotenv").config();
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const redis = require("./config/redis");

redis.connect().catch((error) => {
  console.error("Redis connection failed:", error.message);
});

const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

// Import routes
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const startupRoutes = require("./routes/startupRoutes");
const emailRoutes = require("./routes/emailRoutes");

const app = express();
app.set("trust proxy", 1);

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(helmet());

app.use(express.json({ limit: "1mb" }));

// Rate limiting
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    message: "Too many requests. Try again later."
  }
}));

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running..."
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/startups", startupRoutes);
app.use("/api/emails", emailRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      message: "Maximum file size is 5 MB"
    });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({
      message: "Invalid file upload"
    });
  }

  res.status(err.status || 500).json({
    message: err.status === 400
      ? "Invalid request or file type"
      : "Something went wrong"
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();