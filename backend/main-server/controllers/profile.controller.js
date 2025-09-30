const { client } = require("../../websocket-server/config/redis.config");
const authModel = require("../models/auth.model");

module.exports.addProfileDetails = async (req, res) => {
  const { _id } = req.user;
  const { name, avatarurl } = req.body; // You can set the role here if needed
  try {
    const user = await authModel.findById(_id);
    if (!user) {
      return res
        .status(403)
        .json({ msg: "No user exists with the current email" });
    }
    user.name = name;
    user.avatarurl = avatarurl;

    await user.save();

    return res.status(200).json({ msg: "Profile details added successfully" });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

module.exports.updateProfileDetails = async (req, res) => {
  const { _id } = req.user;
  const { toUpdate } = req.body;

  try {
    const user = await authModel.findById(_id);
    if (!user) {
      return res
        .status(403)
        .json({ msg: "No user exists with the current email" });
    }
    if (!Array.isArray(toUpdate) || toUpdate.length === 0) {
      return res.status(400).json({ msg: "Invalid update data" });
    }
    toUpdate.forEach(({ to, data }) => {
      user[to] = data;
    });
    await user.save();
    return res
      .status(200)
      .json({ msg: "Profile details updated successfully" });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

module.exports.updateNotificationPreference = async (req, res) => {
  const { _id } = req.user;
  const { notificationPreference } = req.body;

  try {
    const user = await authModel.findById(_id);
    if (!user) {
      return res
        .status(403)
        .json({ msg: "No user exists with the current email" });
    }
    user.notificationPreference = notificationPreference;
    await user.save();
    return res.status(200).json({
      msg: "Notification preferences updated successfully",
      notificationPreference,
    });
  } catch (error) {
    console.error("Error updating notification preferences:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

module.exports.updatefcmToken = async (req, res) => {
  const { _id } = req.user;
  const { fcmtoken } = req.body;
  try {
    const user = await authModel.findById(_id);
    if (!user) {
      return res
        .status(403)
        .json({ msg: "No user exists with the current email" });
    }
    user.fcmtoken = [...(user.fcmtoken || []), fcmtoken];
    await user.save();
    return res.status(200).json({
      msg: "FCM token updated successfully",
      fcmtoken,
    });
  } catch (error) {
    console.error("Error updating FCM token:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

module.exports.getuserDetails = async (req, res) => {
  const { _id } = req.user;
  try {
    // const user = await client.get(`userDeatils:${_id}`);
    // if (user) {
    //   return res.status(200).json({ user });
    // }
    const mongouser = await authModel
      .findById(_id)
      .select("_id name email avatarurl notificationPreference fcmtoken role");
    if (!mongouser) {
      return res
        .status(403)
        .json({ msg: "No user exists with the current email" });
    }
    // client.setEx(`userDeatils:${_id}`, 3600, JSON.stringify(mongouser));
    return res.status(200).json({ data: mongouser });
  } catch (error) {
    console.error("Error fetching user details:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};
