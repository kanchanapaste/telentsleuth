const express = require("express");
const router = express.Router();
const {
  handleLogin,
  handleRegister,
  handleSendOtp,
  handleVerifyOtp,
  handleLogout,
  handleGoogleAuth,
} = require("../controllers/auth.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");
router.post("/register", handleRegister);
router.post("/login", handleLogin);
router.get("/send-otp", isAuthenticated, handleSendOtp);
router.post("/verify-otp", isAuthenticated, handleVerifyOtp);
router.post("/logout", isAuthenticated, handleLogout);
router.get("/handle-google-auth", handleGoogleAuth);
module.exports = router;
