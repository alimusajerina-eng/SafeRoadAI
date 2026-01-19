const express = require("express");
const router = express.Router();
const {
  getReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  verifyReport,
} = require("../controllers/reportController");

const { protect, authorize } = require("../middleware/auth");

// Include other resource routers
const incidentRouter = require("./incidents");

// Reroute into other resource routers
router.use("/:reportId/incidents", incidentRouter);

router
  .route("/")
  .get(protect, authorize("admin", "worker"), getReports)
  .post(protect, createReport);

router
  .route("/:id")
  .get(protect, getReport)
  .put(protect, updateReport)
  .delete(protect, deleteReport);

router
  .route("/:id/verify")
  .put(protect, authorize("admin", "worker"), verifyReport);

module.exports = router;
