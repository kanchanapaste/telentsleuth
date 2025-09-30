const { connectRabbitMQ, closeRabbitMQ } = require("../config/rabitmq.config");
const QUEUE_NAME = "notification_queue";
module.exports.sendNotification = async (message) => {
  try {
    const { channel } = await connectRabbitMQ();
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
    console.log(`📩 Sent to ${QUEUE_NAME}:`, message);
    setTimeout(async () => {
      await closeRabbitMQ();
    }, 1000);
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};
