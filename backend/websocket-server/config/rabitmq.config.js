const amqp = require("amqplib");

const RABBITMQ_URL = process.env.RABBITMQ_URL;

let connection = null;
let channel = null;

const connectRabbitMQ = async () => {
  if (connection && channel) {
    return { connection, channel }; // Reuse existing connection
  }

  try {
    console.log("🔗 Connecting to RabbitMQ...");
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    console.log("✅ RabbitMQ Connected!");

    return { connection, channel };
  } catch (error) {
    console.error("❌ RabbitMQ Connection Failed:", error);
    process.exit(1); // Exit process if connection fails
  }
};

const closeRabbitMQ = async () => {
  if (connection) {
    await connection.close();
    console.log("🔌 RabbitMQ Connection Closed.");
    connection = null;
    channel = null;
  }
};

module.exports = { connectRabbitMQ, closeRabbitMQ };
