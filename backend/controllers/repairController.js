const Repair = require("../models/Repair");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

exports.getRepairs = asyncHandler(async (req, res, next) => {
  const repairs = await Repair.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: repairs.length,
    data: repairs,
  });
});

exports.getRepair = asyncHandler(async (req, res, next) => {
  const repair = await Repair.findById(req.params.id);

  if (!repair) {
    return next(
      new ErrorResponse(`Repair not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: repair,
  });
});

exports.createRepair = asyncHandler(async (req, res, next) => {
  // Handle location if it's a string
  if (req.body.location && typeof req.body.location === "string") {
    req.body.location = {
      type: "Point",
      coordinates: [0, 0],
      address: req.body.location,
    };
  }

  const repair = await Repair.create(req.body);

  res.status(201).json({
    success: true,
    data: repair,
  });
});

exports.updateRepair = asyncHandler(async (req, res, next) => {
  let repair = await Repair.findById(req.params.id);

  if (!repair) {
    return next(
      new ErrorResponse(`Repair not found with id of ${req.params.id}`, 404)
    );
  }

  repair = await Repair.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: repair,
  });
});

exports.deleteRepair = asyncHandler(async (req, res, next) => {
  const repair = await Repair.findById(req.params.id);

  if (!repair) {
    return next(
      new ErrorResponse(`Repair not found with id of ${req.params.id}`, 404)
    );
  }

  await repair.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

exports.getRepairsInRadius = asyncHandler(async (req, res, next) => {
  const { zipcode, distance } = req.params;

  // This is a simplified version - in production, you'd geocode the zipcode
  res.status(200).json({
    success: true,
    count: 0,
    data: [],
  });
});
