const express = require("express");
const router = express.Router();
const { sendNotification } = require("../controllers/test.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");

router.post("/send-notification", isAuthenticated, sendNotification);
module.exports = router;
