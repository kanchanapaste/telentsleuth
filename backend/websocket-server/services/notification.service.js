const { connectRabbitMQ } = require("../config/rabitmq.config");
const { client } = require("../config/redis.config");
const UserModel = require("../models/auth.model");
const QUEUE_NAME = "notification_queue";
const getPreference = async (userId) => {
  try {
    const preference = await UserModel.findById(userId).select(
      "notificationPreference fcmtoken email"
    );
    return {
      preferences: preference?.notificationPreference || ["email"],
      fcmtoken: preference?.fcmtoken || [],
      email: preference?.email || null,
    };
  } catch (error) {
    console.error("❌ Error getting notification preference:", error);
    return { preferences: ["email"], fcmtoken: [], email: null };
  }
};

const getIsOnline = async (userId) => {
  try {
    const socketId = await client.get(`socket:${userId}`);
    return { isOnline: !!socketId, socketId };
  } catch (error) {
    console.error("❌ Error checking online status:", error);
    return { isOnline: false, socketId: null };
  }
};

const notificationDigest = async (msg) => {
  try {
    const userId = msg.userId;
    const { preferences, fcmtoken, email } = await getPreference(userId);
    // Force Email for certain message types
    const forceEmailTypes = ["otp", "credential_message"];
    if (forceEmailTypes.includes(msg.type)) {
      console.log(`🔐 ${msg.type} must be sent via Email.`);
      return {
        userId,
        type: msg.type,
        channel: "email",
        meta: msg.meta,
        from: msg.from,
        email,
      };
    }

    // Get user preferences and online status

    const { isOnline, socketId } = await getIsOnline(userId);

    if (isOnline) {
      console.log("📲 User is online. Sending in-app notification.");
      return {
        userId,
        type: msg.type,
        channel: "inapp",
        meta: msg.meta,
        from: msg.from,
        email,
        socketId,
      };
    }

    if (!isOnline && preferences.includes("push")) {
      console.log("📩 User is offline, prefers push notifications.");
      return {
        userId,
        type: msg.type,
        channel: "push",
        meta: msg.meta,
        from: msg.from,
        email,
        fcmtoken,
      };
    }

    console.log("📧 User is offline. Sending email notification.");
    return {
      userId,
      type: msg.type,
      channel: "email",
      meta: msg.meta,
      from: msg.from,
      email,
    };
  } catch (error) {
    console.error("❌ Error processing notification digest:", error);
    return null; // Return null to indicate failure
  }
};

const resendNotification = async (message) => {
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
  } catch (error) {}
};

module.exports = {
  getPreference,
  getIsOnline,
  notificationDigest,
  resendNotification,
};
