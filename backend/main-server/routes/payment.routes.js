const express = require("express");
const router = express.Router();
const {
  makePayment,
  validatePayment,
} = require("../controllers/payment.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");
const { route } = require("./auth.routes");
router.post("/pay", isAuthenticated, makePayment);
router.get("/vailidate-payment", isAuthenticated, validatePayment);
module.exports = router;
