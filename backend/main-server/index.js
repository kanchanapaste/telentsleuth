const express = require("express");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");
dotenv.config({ path: "../.env" });

const app = express();
const port = process.env.MAIN_PORT || 3000;

app.use(
  cors({
    origin: ["http://localhost:5173"], // ✅ Explicitly define allowed origins
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const connectToDB = require("./config/monodb.config");
const { connectToRedis } = require("./config/redis.config");
connectToDB();
connectToRedis();

// Route imports
const authRouter = require("./routes/auth.routes");
const profileRouter = require("./routes/profile.routes");
const testRouter = require("./routes/test.routes");
const paymentRouter = require("./routes/payment.routes");
const applicantRouter = require("./routes/applicent.routes");
const recruterRouter = require("./routes/recruter.routes");
// Routes

app.get("/", (req, res) => {
  return res.json({ msg: "Server is up and running" });
});
app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/test", testRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/applicant", applicantRouter);
app.use("/api/recruter", recruterRouter);
// Start the server
app.listen(port, () => {
  console.log(`Main server is running at http://localhost:${port}`);
});
