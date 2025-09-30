const express = require("express");
const multer = require("multer");
const upload = require("../middlewares/multer.middleware");
const {
  handleapplyJob,
  handleGetallJobopenings,
  handleGetStatusOfJob,
  handleGetquestions,
} = require("../controllers/apllicent.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/apply", upload.single("resume"), isAuthenticated, handleapplyJob);
router.get("/get-jobs", isAuthenticated, handleGetallJobopenings);
router.get("/checkstatus", isAuthenticated, handleGetStatusOfJob);
router.get("/getquestions", isAuthenticated, handleGetquestions);
module.exports = router;
