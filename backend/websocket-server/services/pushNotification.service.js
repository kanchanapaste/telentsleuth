const admin = require("firebase-admin");
module.exports.pushNotification = async (fcmToken, meta) => {
  if (!fcmToken) {
    console.error("FCM token is required");
    return;
  }
  console.log(fcmToken);
  const message = {
    token: fcmToken,
    notification: {
      title: meta.title,
      body: meta.body,
    },
    data: meta.data || {},
    webpush: {
      notification: {
        click_action: meta.clickAction || "https://example.com",
      },
    },
  };

  try {
    const response = await admin.messaging().send(message);
    console.log("Notification sent successfully:", response);
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};
