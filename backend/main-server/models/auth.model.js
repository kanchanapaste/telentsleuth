const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const AuthSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    avatarurl: {
      type: String,
    },
    // profileId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "profile",
    //   default: null,
    // },
    verifed: {
      type: Boolean,
      default: false,
    },
    notificationPreference: {
      type: [String],
      enum: ["email", "push", "inapp"],
      default: ["email", "inapp"],
    },
    fcmtoken: {
      type: [String],
      default: [],
    },

    role: {
      type: String, //commentout and add the roles if you whant
      enum: ["recruiter", "applicant"],
      default: "applicant",
    },
  },
  { timestamps: true }
);
AuthSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const UserModel = mongoose.model("Auth", AuthSchema);
module.exports = UserModel;
