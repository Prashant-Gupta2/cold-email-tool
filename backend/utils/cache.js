const redis = require("../config/redis");

exports.getCache = async (key) => {
  try {
    if (!redis.isReady) return null;

    const data = await redis.get(key);

    return data ? JSON.parse(data) : null;

  } catch (error) {
    console.error("Cache read error:", error.message);
    return null;
  }
};

exports.setCache = async (key, data, ttl = 300) => {
  try {
    if (!redis.isReady) return;

    await redis.set(key, JSON.stringify(data), {
      EX: ttl
    });

  } catch (error) {
    console.error("Cache write error:", error.message);
  }
};