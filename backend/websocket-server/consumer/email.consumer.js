const { connectRabbitMQ } = require("../config/rabitmq.config");
const notificationModel = require("../models/notification.model");
const mailservice = require("../services/mail.service");

const QUEUE_NAME = "email_queue";

module.exports.consumeEmailNotifications = async () => {
  try {
    const { channel } = await connectRabbitMQ();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log("📧 Email Consumer Listening on:", QUEUE_NAME);

    channel.consume(QUEUE_NAME, async (msg) => {
      if (msg !== null) {
        const notification = JSON.parse(msg.content.toString());
        console.log("📨 Received Email Notification:", notification);

        let response;
        if (notification.type === "otp") {
          response = await mailservice.sendotp(
            notification.email,
            notification.meta.otp
          );
        } else {
          response = await mailservice.sendnotification(
            notification.email,
            notification.meta
          );
          notificationModel.create({
            recipient: notification.userId,
            sender: notification.from,
            title: notification.meta.title,
            body: notification.meta.body,
            data: notification.meta.data,
          });
        }
        console.log(`📧 Email Response:`, response);
        if (response.success) {
          console.log("✅ Email sent successfully.");
        } else {
          console.error("❌ Error sending Email:", response.message);
        }
        channel.ack(msg);
      }
    });
  } catch (error) {
    console.error("❌ Error in Email Consumer:", error);
  }
};
