/**
 * @file Incident.js
 * @description Mongoose schema and model for incident records. Incidents are
 * linked to `Report` documents and include location (GeoJSON Point), status,
 * type, severity and assignment metadata. This file also defines a pre-remove
 * hook to cascade-delete related `Repair` documents.
 */

const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Report",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Please add a title"],
      trim: true,
      maxlength: [100, "Title cannot be more than 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        index: "2dsphere",
      },
      address: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    status: {
      type: String,
      enum: [
        "reported",
        "under-investigation",
        "in-progress",
        "resolved",
        "closed",
      ],
      default: "reported",
    },
    type: {
      type: String,
      required: [true, "Please select an incident type"],
      enum: ["accident", "crime", "hazard", "public-disturbance", "other"],
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    images: [String],
    isPublic: {
      type: Boolean,
      default: true,
    },
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    resolutionNotes: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);


// Create geospatial index for queries using location
incidentSchema.index({ location: "2dsphere" });

/**
 * Pre-remove hook: when an incident is removed, delete associated repairs to
 * keep the data consistent. This uses `remove()` and must be triggered by a
 * document-level remove operation.
 */
incidentSchema.pre("remove", async function (next) {
  await this.model("Repair").deleteMany({ incident: this._id });
  next();
});

module.exports = mongoose.model("Incident", incidentSchema);
