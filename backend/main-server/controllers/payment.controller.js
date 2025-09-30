const axios = require("axios");
const sha256 = require("sha256");
const uniqid = require("uniqid");
const Payment = require("../models/payment.model"); // Assuming Payment is a Mongoose model

const MERCHANT_ID = "PGTESTPAYUAT";
const PHONE_PE_HOST_URL = "https://api-preprod.phonepe.com/apis/pg-sandbox";
const SALT_INDEX = 1;
const SALT_KEY = "099eb0cd-02cf-4e2a-8aca-3e6c6aff0399";
const APP_BE_URL = "http://localhost:5173";

const subscription = {
  id: "67e05e1d7114689604cbcc31",
  name: "Basic",
  price: 499,
  currency: "INR",
  tokens: 1000,
  billingCycle: "monthly",
  benefits: [
    "Access to core features",
    "Basic support",
    "1,000 tokens per month",
  ],
  status: "active",
  autoRenew: true,
  startDate: "2024-03-01",
  endDate: "2024-04-01",
};

module.exports.makePayment = async (req, res) => {
  try {
    const { _id } = req.user;

    // Fetch subscription details (Dynamic fetching can be added later)
    const selectedSubscription = subscription;

    if (!selectedSubscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    // Generate unique transaction ID
    let merchantTransactionId = uniqid();

    // Store payment request in DB
    const paymentRecord = await Payment.create({
      userId: _id,
      merchantTransactionId,
      amount: selectedSubscription.price * 100, // Convert to paise
      currency: "INR",
      status: "pending",
    });

    // Prepare payment payload for PhonePe
    let paymentPayload = {
      merchantId: MERCHANT_ID,
      merchantTransactionId,
      merchantUserId: _id,
      amount: selectedSubscription.price * 100, // Convert to paise
      redirectUrl: `${APP_BE_URL}/payment/validate/${merchantTransactionId}`,
      redirectMode: "REDIRECT",
      mobileNumber: "9999999999",
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    // Encode payload in Base64
    let base64EncodedPayload = Buffer.from(
      JSON.stringify(paymentPayload)
    ).toString("base64");

    // Generate X-VERIFY checksum
    let checksumString = base64EncodedPayload + "/pg/v1/pay" + SALT_KEY;
    let xVerifyChecksum = sha256(checksumString) + "###" + SALT_INDEX;

    // Call PhonePe API
    let response = await axios.post(
      `${PHONE_PE_HOST_URL}/pg/v1/pay`,
      { request: base64EncodedPayload },
      {
        headers: {
          "Content-Type": "application/json",
          "X-VERIFY": xVerifyChecksum,
          accept: "application/json",
        },
      }
    );

    if (response.data.success) {
      return res.json({
        success: true,
        redirectUrl: response.data.data.instrumentResponse.redirectInfo.url,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Payment initiation failed",
        error: response.data,
      });
    }
  } catch (error) {
    console.error("Payment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
module.exports.validatePayment = async (req, res) => {
  try {
    const { merchantTransactionId } = req.body;

    if (!merchantTransactionId) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Transaction ID" });
    }

    // Generate URL and checksum
    let statusUrl = `${PHONE_PE_HOST_URL}/pg/v1/status/${MERCHANT_ID}/${merchantTransactionId}`;
    let checksumString =
      `/pg/v1/status/${MERCHANT_ID}/${merchantTransactionId}` + SALT_KEY;
    let xVerifyChecksum = sha256(checksumString) + "###" + SALT_INDEX;

    // Call PhonePe API
    let response = await axios.get(statusUrl, {
      headers: {
        "Content-Type": "application/json",
        "X-VERIFY": xVerifyChecksum,
        accept: "application/json",
      },
    });

    let paymentStatus =
      response.data.code === "PAYMENT_SUCCESS" ? "success" : "failed";

    // Update Payment Status in Database
    const paymentUpdate = await Payment.findOneAndUpdate(
      { merchantTransactionId },
      { status: paymentStatus },
      { new: true }
    );

    if (!paymentUpdate) {
      return res
        .status(404)
        .json({ success: false, message: "Payment record not found" });
    }

    return res.json({
      success: true,
      message: "Payment status updated successfully",
      paymentStatus: paymentStatus,
      data: response.data,
    });
  } catch (error) {
    console.error("Payment Validation Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
