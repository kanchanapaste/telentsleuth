const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
let io = null;
function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });
  io.use(async (socket, next) => {
    const cookies = socket.handshake.headers.cookie;

    if (!cookies) {
      console.error("Authentication error: No cookies found");
      return next(new Error("Authentication error: No cookies found"));
    }
    const token = getCookieValue(cookies, "authCookies");

    if (!token) {
      console.error("Authentication error: Token missing");
      return next(new Error("Authentication error: Token missing"));
    }
    try {
      const user = await jwt.verify(token, process.env.JWT_SECRET);
      console.log(user);
      socket.user = user;
      next();
    } catch (error) {
      console.error("Authentication error: Invalid token", error.message);
      next(new Error("Authentication error: Invalid token"));
    }
  });
}
function getIO() {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
}
function getCookieValue(cookies, cookieName) {
  const match = cookies.match(new RegExp("(^| )" + cookieName + "=([^;]+)"));
  if (match) return match[2];
  return null;
}
module.exports = { initSocket, getIO };
