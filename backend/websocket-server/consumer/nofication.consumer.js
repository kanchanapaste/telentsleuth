const { connectRabbitMQ } = require("../config/rabitmq.config");
const { notificationDigest } = require("../services/notification.service");

const QUEUE_NAME = "notification_queue";

module.exports.consumeNotifications = async () => {
  try {
    const { channel } = await connectRabbitMQ();
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    console.log("🚀 Main Consumer Listening on Queue:", QUEUE_NAME);

    channel.consume(QUEUE_NAME, async (msg) => {
      if (msg !== null) {
        const message = JSON.parse(msg.content.toString());
        console.log("📥 Received:", message);
        const digestedMessage = await notificationDigest(message);
        if (!digestedMessage) {
          console.log("❌ Failed to process message:", message);
          channel.ack(msg);
          return;
        }
        const { channel: targetQueue } = digestedMessage;

        const queueMap = {
          inapp: "inapp_queue",
          push: "push_queue",
          email: "email_queue",
        };
        const targetQueueName = queueMap[targetQueue] || "email_queue";
        console.log(targetQueueName);
        await channel.assertQueue(targetQueueName.toString(), {
          durable: true,
        });
        channel.sendToQueue(
          targetQueueName,
          Buffer.from(JSON.stringify(digestedMessage)),
          {
            persistent: true,
          }
        );
        console.log(`✅ Routed to ${targetQueueName}:`, digestedMessage);
        channel.ack(msg);
      }
    });
  } catch (error) {
    console.error("❌ Error in Notification Consumer:", error);
  }
};
