const { config } = require("dotenv");
config({ path: "../.env" });

const express = require("express");
const { createServer } = require("http");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { initSocket, getIO } = require("./config/socket.config");
const { connectToRedis, client } = require("./config/redis.config");
const connectToDB = require("./config/monodb.config");
const admin = require("firebase-admin");
const serviceAccount = require("./firebase-admin-config.json");
const { consumeEmailNotifications } = require("./consumer/email.consumer");
const { consumeNotifications } = require("./consumer/nofication.consumer");

const { consumePushNotifications } = require("./consumer/push.consumer");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

const httpServer = createServer(app);

async function startServer() {
  try {
    await connectToDB();
    await connectToRedis();
    await initSocket(httpServer);

    const io = getIO();
    console.log("Socket.IO is ready... Waiting for connections.");

    io.on("connection", (socket) => {
      console.log("New socket connected:", socket.id);

      if (socket.user && socket.user._id) {
        client.set(`socket:${socket.user._id}`, socket.id);
      }
      socket.on("disconnect", () => {
        if (socket.user && socket.user._id) {
          client.del(`socket:${socket.user._id}`);
        }
        console.log("Socket disconnected:", socket.id);
      });
    });

    consumeNotifications();
    consumeEmailNotifications();
    setTimeout(() => {
      const { consumeInAppNotifications } = require("./consumer/inApp.cosumer");
      consumeInAppNotifications();
    }, 1000);

    consumePushNotifications();

    const port = process.env.WEBSOCKET_PORT || 8000;
    httpServer.listen(port, () => {
      console.log(`Server is listening at http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
  }
}

startServer();
