const authModel = require("../models/auth.model");
const authServices = require("../services/auth.service");
const bcrypt = require("bcrypt");
const { client } = require("../config/redis.config");
const { sendNotification } = require("../producer/nofification.producer");
const { oauth2Client } = require("../config/google.config");
const { default: axios } = require("axios");
module.exports.handleRegister = async (req, res) => {
  try {
    const { email, password, confirmPassword, name, role } = req.body;
    console.log(email, password, confirmPassword, name, role);
    if (!email || !password || !confirmPassword || !name || !role) {
      return res.status(400).json({ msg: "All fields are required" });
    }
    if (password !== confirmPassword) {
      return res
        .status(403)
        .json({ msg: "Both password and confirm password should be the same" });
    }
    const existingUser = await authModel.findOne({ email });
    if (existingUser) {
      return res
        .status(403)
        .json({ msg: "User with this email already exists" });
    }
    const newUser = await authModel.create({ email, password, name, role });
    const token = authServices.signJwt({
      _id: newUser._id,
      isVerified: false,
      email: newUser.email,
      role: newUser.role,
    });
    res.cookie("authCookies", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 604800000,
    });
    return res.status(201).json({
      msg: "User created successfully",
      data: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        fcmtoken: newUser.fcmtoken,
        notificationPreference: newUser.notificationPreference,
      },
    });
  } catch (error) {
    console.error("Error in registering the user:", error.message);
    res.status(500).json({ msg: "Error in creating the user" });
  }
};
module.exports.handleLogin = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ msg: "All fields are required" });
    }
    const user = await authModel.findOne({ email });
    if (!user) {
      return res
        .status(403)
        .json({ msg: "No user exists with the current email" });
    }
    if (user.role !== role) {
      return res.status(403).json({ msg: "Invalid role" });
    }
    const isCorrectPassword = await bcrypt.compare(password, user.password);
    if (!isCorrectPassword) {
      return res.status(403).json({ msg: "Invalid password" });
    }
    const playload = {
      _id: user._id,
      isVerified: user.verifed,
      email: user.email,
      role: user.role,
    };
    const token = authServices.signJwt(playload);

    res.cookie("authCookies", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 604800000, // 7 days
    });
    return res.status(200).json({
      msg: "Login successful",
      data: {
        ...playload,
        name: user.name,
        fcmtoken: user.fcmtoken,
        notificationPreference: user.notificationPreference,
      },
    });
  } catch (error) {
    console.error("Error in logging the user:", error.message);
    res.status(500).json({ msg: "Error in logging the user" });
  }
};

module.exports.handleSendOtp = async (req, res) => {
  try {
    const { _id } = req.user;
    const user = await authModel.findById(_id);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    if (user.verifed) {
      return res.status(400).json({ msg: "User is already verified" });
    }
    // Rate limiting: Check if OTP was sent recently
    const lastSent = await client.get(`otp:emailAuthentication:${_id}`);
    if (lastSent) {
      return res
        .status(429)
        .json({ msg: "OTP request too frequent. Try again later." });
    }
    const otp = authServices.generateOtp();
    await client.setEx(`otp:emailAuthentication:${_id}`, 80, otp);
    // Send OTP via email notification service
    sendNotification({ type: "otp", userId: _id, meta: { otp } });
    return res
      .status(200)
      .json({ msg: "Successfully sent OTP to your registered email" });
  } catch (error) {
    console.error("Error in sending OTP:", error);
    return res.status(500).json({ msg: "Error in sending OTP" });
  }
};

module.exports.handleVerifyOtp = async (req, res) => {
  const { resivedOtp } = req.body;
  console.log(req.body);
  if (!resivedOtp) {
    return res.status(400).json({ msg: "All fields are required" });
  }
  const { _id } = req.user;
  try {
    const user = await authModel.findById(_id);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    if (user.verifed) {
      return res.status(400).json({ msg: "User is already verified" });
    }
    const otp = await client.get(`otp:emailAuthentication:${_id}`);
    if (!otp) {
      return res.status(400).json({ msg: "The OTP has expired" });
    }
    if (otp !== resivedOtp) {
      return res.status(400).json({ msg: "Invalid OTP" });
    }
    user.verifed = true;
    await user.save();
    await client.del(`otp:emailAuthentication:${_id}`);
    return res.status(200).json({ msg: "OTP verified successfully" });
  } catch (error) {
    console.error("Error in Verifying OTP:", error);
    return res.status(500).json({ msg: "Error in verifying OTP" });
  }
};

module.exports.handleLogout = async (req, res) => {
  try {
    const { _id } = req.user;
    const user = await authModel.findById(_id);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    user.fcmtoken = [];
    await user.save();
    res.clearCookie("authCookies", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    return res.status(200).json({ msg: "Logout successful" });
  } catch (error) {
    console.error("Error in logging out:", error.message);
    console.error("Error in logging out:", error);
    return res.status(500).json({ msg: "Error in logging out" });
  }
};

module.exports.handleGoogleAuth = async (req, res) => {
  const code = req.query.code;
  try {
    // Get Google token
    const googleRes = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(googleRes.tokens);

    // Fetch user details from Google
    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes.tokens.access_token}`
    );

    const { email, name, picture } = userRes.data;

    // Check if user exists
    let user = await authModel.findOne({ email });

    if (user) {
      const payload = {
        _id: user._id,
        isVerified: user.verifed, // Fixed typo
        email: user.email,
      };
      const token = authServices.signJwt(payload);

      res.cookie("authCookies", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 604800000, // 7 days
      });

      return res.status(200).json({
        msg: "Login successful",
        data: {
          ...payload,
          name: user.name,
          fcmtoken: user.fcmtoken,
          notificationPreference: user.notificationPreference,
        },
      });
    }

    // Generate a secure random password
    const password = "vish@2004";

    // Create new user
    const newUser = await authModel.create({
      email,
      password,
      name,
      avatarurl: picture,
    });

    const token = authServices.signJwt({
      _id: newUser._id,
      isVerified: false,
      email: newUser.email,
    });

    res.cookie("authCookies", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 604800000,
    });

    return res.status(201).json({
      msg: "User created successfully",
      data: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        fcmtoken: newUser.fcmtoken,
        notificationPreference: newUser.notificationPreference,
        isVerified: newUser.verifed,
      },
    });
  } catch (error) {
    console.error("Google Auth Error:", error);

    return res.status(500).json({
      msg: "Google authentication failed",
      error: error.message,
    });
  }
};
