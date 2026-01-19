const express = require("express");
const router = express.Router();
const {
  getRepairs,
  getRepair,
  createRepair,
  updateRepair,
  deleteRepair,
  getRepairsInRadius,
} = require("../controllers/repairController");

const { protect, authorize } = require("../middleware/auth");

router.route("/radius/:zipcode/:distance").get(getRepairsInRadius);

router
  .route("/")
  .get(getRepairs)
  .post(protect, authorize("admin", "worker"), createRepair);

router
  .route("/:id")
  .get(getRepair)
  .put(protect, updateRepair)
  .delete(protect, authorize("admin"), deleteRepair);

module.exports = router;
