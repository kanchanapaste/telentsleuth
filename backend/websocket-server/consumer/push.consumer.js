const { connectRabbitMQ } = require("../config/rabitmq.config");
const notificationModel = require("../models/notification.model");
const { pushNotification } = require("../services/pushNotification.service");

const QUEUE_NAME = "push_queue";

module.exports.consumePushNotifications = async () => {
  try {
    const { channel } = await connectRabbitMQ();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log("📩 Push Consumer Listening on:", QUEUE_NAME);
    channel.consume(QUEUE_NAME, (msg) => {
      if (msg !== null) {
        const notification = JSON.parse(msg.content.toString());
        console.log("📳 Push Notification:", notification);
        console.log("fcm token..............", notification.fcmtoken);
        pushNotification(notification.fcmtoken[0], notification.meta);
        notificationModel.create({
          recipient: notification.userId,
          sender: notification.from,
          title: notification.meta.title,
          body: notification.meta.body,
          data: notification.meta.data,
        });
        channel.ack(msg);
      }
    });
  } catch (error) {
    console.error("❌ Error in Push Consumer:", error);
  }
};
