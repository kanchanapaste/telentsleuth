const authServices = require("../services/auth.service");

module.exports.isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.authCookies;

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decodedToken = authServices.verifyJwt(token);

    if (!decodedToken) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    req.user = decodedToken;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
// module.exports.isVerfied=async(req,res,next)=>{
//     try {
//         user
//         next();
//       } catch (error) {
//         console.error("Authentication error:", error);
//         return res.status(500).json({ message: "Internal server error" });
//       }
// }
