/**
 * @file incidentController.js
 * @description Controller for incident CRUD operations and related actions
 * (list, retrieve, create, update, delete, assign). Applies filtering based
 * on query parameters and enforces simple role-based access control where
 * necessary.
 */

const Incident = require("../models/Incident");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

/**
 * Get a list of incidents. Supports optional query parameters for search,
 * type and status. Non-admin/worker users will not see incidents in
 * `reported` status.
 *
 * @route GET /api/incidents
 * @query {string} search
 * @query {string} type
 * @query {string} status
 */
exports.getIncidents = asyncHandler(async (req, res, next) => {
  const { search, type, status } = req.query;

  let query = {};

  // Filter by type
  if (type) {
    query.type = type;
  }

  // Filter by status
  if (status) {
    query.status = status;
  }

  // Search by title or description
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { "location.address": { $regex: search, $options: "i" } },
    ];
  }

  // For non-admin/worker users, only show verified incidents (not reported status)
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "worker")) {
    query.status = { $ne: "reported" };
  }

  const incidents = await Incident.find(query).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: incidents.length,
    incidents,
  });
});

/**
 * Get a single incident by id.
 *
 * @route GET /api/incidents/:id
 */
exports.getIncident = asyncHandler(async (req, res, next) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return next(
      new ErrorResponse(`Incident not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: incident,
  });
});

/**
 * Create a new incident. Accepts a `location` string or object; if a string
 * is provided it is converted to a basic GeoJSON Point (placeholder coords).
 * In production this should be replaced with geocoding logic.
 *
 * @route POST /api/incidents
 */
exports.createIncident = asyncHandler(async (req, res, next) => {
  // If location is a string, convert to coordinates format
  if (req.body.location && typeof req.body.location === "string") {
    // For now, set default coordinates (0,0) - should be geocoded in production
    req.body.location = {
      type: "Point",
      coordinates: [0, 0],
      address: req.body.location,
    };
  }

  const incident = await Incident.create(req.body);

  res.status(201).json({
    success: true,
    data: incident,
  });
});

/**
 * Update an existing incident. Only users with role `admin` or `worker`
 * are authorized to perform updates; others receive a 401 error.
 *
 * @route PUT /api/incidents/:id
 */
exports.updateIncident = asyncHandler(async (req, res, next) => {
  let incident = await Incident.findById(req.params.id);

  if (!incident) {
    return next(
      new ErrorResponse(`Incident not found with id of ${req.params.id}`, 404)
    );
  }

  // Only admins and workers can update incidents
  if (req.user.role !== "admin" && req.user.role !== "worker") {
    return next(
      new ErrorResponse(`User is not authorized to update incidents`, 401)
    );
  }

  incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: incident,
  });
});

/**
 * Delete an incident by id.
 *
 * @route DELETE /api/incidents/:id
 */
exports.deleteIncident = asyncHandler(async (req, res, next) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return next(
      new ErrorResponse(`Incident not found with id of ${req.params.id}`, 404)
    );
  }

  await incident.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Assign or update assignment metadata for an incident. Accepts body
 * attributes to update the incident (e.g., `assignedTo`).
 *
 * @route POST /api/incidents/:id/assign
 */
exports.assignIncident = asyncHandler(async (req, res, next) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return next(
      new ErrorResponse(`Incident not found with id of ${req.params.id}`, 404)
    );
  }

  incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: incident,
  });
});
