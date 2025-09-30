const { createClient } = require("redis");
const client = createClient({
  username: "default",
  password: "JsCFdxLsFycSNYrg7agGmvuPdLPwAAm7",
  socket: {
    host: "redis-14095.c98.us-east-1-4.ec2.redns.redis-cloud.com",
    port: 14095,
  },
});
async function connectToRedis() {
  try {
    if (!client.isOpen) {
      await client.connect();
      console.log("✅ Connected to Redis");
    }
  } catch (error) {
    console.error("❌ Redis connection error:", error);
  }
}
module.exports = { client, connectToRedis };
