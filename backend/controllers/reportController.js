const Report = require("../models/Report");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

exports.getReports = asyncHandler(async (req, res, next) => {
  const reports = await Report.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports,
  });
});

exports.getReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: report,
  });
});

exports.createReport = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.user = req.user.id;

  // Handle location if it's a string
  if (req.body.location && typeof req.body.location === "string") {
    req.body.location = {
      type: "Point",
      coordinates: [0, 0],
      address: req.body.location,
    };
  }

  const report = await Report.create(req.body);

  res.status(201).json({
    success: true,
    data: report,
  });
});

exports.updateReport = asyncHandler(async (req, res, next) => {
  let report = await Report.findById(req.params.id);

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is report owner or admin
  if (report.user.toString() !== req.user.id && req.user.role !== "admin") {
    return next(
      new ErrorResponse(`User is not authorized to update this report`, 401)
    );
  }

  report = await Report.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: report,
  });
});

exports.deleteReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is report owner or admin
  if (report.user.toString() !== req.user.id && req.user.role !== "admin") {
    return next(
      new ErrorResponse(`User is not authorized to delete this report`, 401)
    );
  }

  await report.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

exports.verifyReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id).populate("user");

  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }

  // Update report status
  report.status = "resolved";
  report.verifiedBy = req.user.id;
  report.verifiedAt = Date.now();

  await report.save();

  // Create incident from verified report
  const Incident = require("../models/Incident");
  const incident = await Incident.create({
    report: report._id,
    title: report.title,
    description: report.description,
    location: report.location,
    type: report.type,
    severity: report.severity,
    status: "under-investigation", // Initial status for incident
  });

  res.status(200).json({
    success: true,
    data: report,
    incident: incident,
  });
});
