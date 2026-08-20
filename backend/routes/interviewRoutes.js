const express = require("express");
const router = express.Router();
const {
  saveInterview,
  getInterviews,
  getInterviewById,
} = require("../controllers/interviewController");
const { protect } = require("../middleware/authMiddleware");

router.route("/").post(protect, saveInterview).get(protect, getInterviews);
router.route("/:id").get(protect, getInterviewById);

module.exports = router;
