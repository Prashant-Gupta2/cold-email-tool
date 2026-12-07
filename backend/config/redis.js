const { createClient } = require("redis");

const redis = createClient({
  url: process.env.REDIS_URL,
  disableOfflineQueue: true,
  socket: {
    connectTimeout: 3000
  }
});

redis.on("error", (error) => {
  console.error("Redis Error:", error.message);
});

redis.on("ready", () => {
  console.log("Redis Connected");
});

module.exports = redis;