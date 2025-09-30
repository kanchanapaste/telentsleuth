const jwt = require("jsonwebtoken");
const otpGenerator = require("otp-generator");

class Services {
  signJwt(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET);
  }

  verifyJwt(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      console.error("JWT verification failed:", error.message);
      throw new Error("error in signing the jwt");
    }
  }

  generateOtp() {
    return otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      specialChars: false,
    });
  }
}

const authServices = new Services();
module.exports = authServices;
