const express = require("express");
const router = express.Router();
const {
  addProfileDetails,
  updateProfileDetails,
  updateNotificationPreference,
  updatefcmToken,
  getuserDetails,
} = require("../controllers/profile.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");
router.post("/add-profile", isAuthenticated, addProfileDetails);
router.post("/update-profile", isAuthenticated, updateProfileDetails);
router.post(
  "/update-notification-preference",
  isAuthenticated,
  updateNotificationPreference
);
router.post("/update-fcm-token", isAuthenticated, updatefcmToken);
router.get("/get-profile", isAuthenticated, getuserDetails);

module.exports = router;
