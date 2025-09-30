const { createClient } = require("redis");
const client = createClient({
  username: "default",
  password: "",//change
  socket: {
    host: "",
    port: 14095,
  },
});
const connectToRedis = async () => {
  client.on("error", (err) => console.log("Redis Client Error", err));
  client.on("connect", () => console.log("connected to the redis server"));

  await client.connect();
};
module.exports = { client, connectToRedis };
