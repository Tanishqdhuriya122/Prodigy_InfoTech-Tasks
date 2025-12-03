const { createClient } = require("redis");

const redisUrl = process.env.REDIS_URL; // optional single URL
const client = createClient({
  url: redisUrl || `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`,
  password: process.env.REDIS_PASSWORD || undefined,
  socket: {
    reconnectStrategy: retries => Math.min(retries * 50, 1000)
  }
});

client.on('error', (err) => console.error('Redis Client Error', err));
client.on('connect', () => console.log('Redis connecting...'));
client.on('ready', () => console.log('Redis ready'));

const connectRedis = async () => {
  if (!client.isOpen) await client.connect();
};

module.exports = { client, connectRedis };
