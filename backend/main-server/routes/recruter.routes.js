const express = require("express");
const router = express.Router();
const {
  handleCreateJobOpening,
  handlegetJobopeningsById,
  handleGetSelectedCandidateofjob,
  handlechat,
} = require("../controllers/recruter.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");

router.post("/create-job", isAuthenticated, handleCreateJobOpening);
router.get("/your-jobs", isAuthenticated, handlegetJobopeningsById);
router.get(
  "/getcandidatebyjobopening",
  isAuthenticated,
  handleGetSelectedCandidateofjob
);
router.post("/chat", isAuthenticated, handlechat);
module.exports = router;
