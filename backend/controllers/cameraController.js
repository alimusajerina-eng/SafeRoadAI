/**
 * @file cameraController.js
 * @description Camera-related endpoints used to process AI detections coming
 * from cameras and to simulate detections for testing. Handlers return
 * standardized JSON responses and delegate errors to the central error
 * middleware via `next()`.
 */

const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const Report = require("../models/Report");

/**
 * Handle a camera detection payload (simulated).
 * This endpoint accepts an image payload and camera metadata and returns a
 * standard response. In production this would enqueue the image for AI
 * processing — here it returns a simulated response for testing.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
exports.processDetection = asyncHandler(async (req, res, next) => {
  const { image, cameraId, timestamp } = req.body;

  res.status(200).json({
    success: true,
    message: "Detection processed (simulated)",
    data: {
      detected: false,
      cameraId: cameraId || "unknown",
    },
  });
});

/**
 * Simulate an AI detection flow by creating a `Report` document using a
 * pre-defined set of mock detections. This is a convenience endpoint used
 * in development to exercise downstream logic (report creation, notifications).
 *
 * The created report is marked `pending` so it can be reviewed by staff.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
exports.simulateDetection = asyncHandler(async (req, res, next) => {
  // Simulate AI detection - create a report automatically
  const detections = [
    {
      title: "AI Detected: Vehicle Accident",
      description: "Camera detected a vehicle collision on Highway 101",
      location: {
        type: "Point",
        coordinates: [-118.2437, 34.0522], // Los Angeles
        address: "Highway 101, Los Angeles, CA",
      },
      type: "accident",
      severity: "high",
    },
    {
      title: "AI Detected: Injured Person",
      description: "Camera detected a person requiring medical assistance",
      location: {
        type: "Point",
        coordinates: [-87.6298, 41.8781], // Chicago
        address: "Downtown Chicago, IL",
      },
      type: "accident",
      severity: "critical",
    },
    {
      title: "AI Detected: Road Hazard",
      description: "Camera detected debris on the roadway",
      location: {
        type: "Point",
        coordinates: [-74.006, 40.7128], // NYC
        address: "Broadway, New York, NY",
      },
      type: "hazard",
      severity: "medium",
    },
  ];

  // Randomly select a detection
  const detection = detections[Math.floor(Math.random() * detections.length)];

  // Create report as system user (AI)
  const systemUser = await require("../models/User").findOne({
    email: "admin@saferoad.com",
  });
  if (!systemUser) {
    return next(new ErrorResponse("System user not found", 500));
  }

  const report = await Report.create({
    ...detection,
    user: systemUser._id,
    status: "pending", // AI reports start as pending for verification
  });

  // Simulate notifications
  // Notifications would be sent here in production (logging removed)

  res.status(200).json({
    success: true,
    message: "AI detection simulated",
    data: {
      report,
      notifications: {
        ambulance: true,
        police: true,
        media: true,
      },
    },
  });
});
