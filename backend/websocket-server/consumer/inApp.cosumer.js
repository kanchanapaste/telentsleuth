const { connectRabbitMQ } = require("../config/rabitmq.config");
const { client } = require("../config/redis.config");
const { getIO } = require("../config/socket.config");
const notificationModel = require("../models/notification.model");
const { resendNotification } = require("../services/notification.service");
const QUEUE_NAME = "inapp_queue";

module.exports.consumeInAppNotifications = async () => {
  try {
    const { channel } = await connectRabbitMQ();
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    console.log("📲 In-App Consumer Listening on:", QUEUE_NAME);

    channel.consume(QUEUE_NAME, async (msg) => {
      if (msg !== null) {
        const notification = JSON.parse(msg.content.toString());
        console.log("🔔 In-App Notification:", notification);
        const userSocketId = await client.get(`socket:${notification.userId}`);
        if (userSocketId) {
          const io = getIO();
          console.log(userSocketId);
          io.to(userSocketId).emit("notification", notification);
          await notificationModel.create({
            recipient: notification.userId,
            sender: notification.from,
            title: notification.meta.title,
            body: notification.meta.body,
            data: notification.meta.data,
          });
          console.log(
            `📲 Notification sent to user ${notification.userId} via socket.`
          );
        } else {
          resendNotification(notification);
        }
        channel.ack(msg);
      }
    });
  } catch (error) {
    console.error("❌ Error in In-App Consumer:", error);
  }
};
