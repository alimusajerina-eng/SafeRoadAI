const express = require("express");
const router = express.Router();
const {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident,
  assignIncident,
} = require("../controllers/incidentController");

const { protect, authorize } = require("../middleware/auth");

router
  .route("/")
  .get(getIncidents)
  .post(protect, authorize("admin", "worker"), createIncident);

router
  .route("/:id")
  .get(getIncident)
  .put(protect, updateIncident)
  .delete(protect, authorize("admin"), deleteIncident);

router
  .route("/:id/assign")
  .put(protect, authorize("admin", "worker"), assignIncident);

module.exports = router;
