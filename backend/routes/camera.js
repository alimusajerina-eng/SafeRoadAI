const express = require("express");
const router = express.Router();
const {
  processDetection,
  simulateDetection,
} = require("../controllers/cameraController");

router.post("/detect", processDetection);
router.post("/simulate", simulateDetection);

module.exports = router;
