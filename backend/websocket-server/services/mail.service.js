const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "",
    pass: "", //CHANGE
  },
});
class sendmail {
  sendotp = async (email, otp) => {
    const mailOptions = {
      from: "unkown",
      to: email,
      subject: "Your OTP Code for unkown  ",
      text: `Your OTP code is ${otp}`,
    };
    try {
      const info = await transporter.sendMail(mailOptions);
      return { success: true, message: "OTP sent successfully to your email" };
    } catch (error) {
      console.error("Error sending OTP:", error);
      return { success: false, message: "Error in sending OTP" };
    }
  };
  sendnotification = async (email, data) => {
    try {
      const mailOptions = {
        from: "unkown",
        to: email,
        subject: data.title,
        text: data.body,
      };
      const info = await transporter.sendMail(mailOptions);
      return { success: true, message: "sucsesuflly sent email-notification" };
    } catch (error) {
      console.error("Error sending email-notification:", error);
      return { success: false, message: "Error in sending email-notification" };
    }
  };
}
const mailservice = new sendmail();
module.exports = mailservice;
