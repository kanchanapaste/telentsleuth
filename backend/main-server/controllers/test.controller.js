const { sendNotification } = require("../producer/nofification.producer");

module.exports.sendNotification = async (req, res) => {
  const { userId } = req.body;
  const { _id } = req.user;
  if (!userId) {
    return res.status(400).json({ msg: "please provide the userId" });
  }
  try {
    // send notification to the user
    const notification = {
      userId,
      from: _id,
      type: "user-triggered",
      meta: {
        title: "Test Notification",
        body: "This is a test notification",
        data: {
          type: "test",
        },
      },
    };
    sendNotification(notification);
    res.status(200).json({ msg: "notification sent successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "internal server error" });
  }
};
