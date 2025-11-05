import { createClient } from "redis";
import config from "./config.js";

import { Redis } from "ioredis";

// Configurar Redis con la URL de entorno
const redisURL = new URL(config.redis.url);

export const redisBull = new Redis({
  host: redisURL.hostname,
  port: Number(redisURL.port), // Convertimos el puerto a número
  password: redisURL.password,
  username: redisURL.username,
  family: 0, // IPv4/IPv6
  maxRetriesPerRequest: null, // 🔹 Necesario para BullMQ
});

const redis = createClient({
  url: config.redis.url, // Usa la URL desde el config
});

redis.on("error", (err) => console.error("❌ Redis Client Error:", err));

const connectRedis = async () => {
  try {
    await redis.connect();
    console.log("✅ Connected to Redis");
  } catch (error) {
    console.error("❌ Redis connection failed:", error);
  }
};

connectRedis();

export default redis;
