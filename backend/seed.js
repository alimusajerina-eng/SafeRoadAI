require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Report = require("./models/Report");
const Incident = require("./models/Incident");
const Repair = require("./models/Repair");

const connectDB = require("./config/db");

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Report.deleteMany();
    await Incident.deleteMany();
    await Repair.deleteMany();

    // Create sample users
    const users = await User.create([
      {
        name: "Admin User",
        email: "admin@saferoad.com",
        password: "password123",
        role: "admin",
      },
      {
        name: "Worker User",
        email: "worker@saferoad.com",
        password: "password123",
        role: "worker",
        workerId: "W001",
      },
      {
        name: "Regular User",
        email: "user@saferoad.com",
        password: "password123",
        role: "user",
      },
    ]);

    // Create sample reports
    const reports = await Report.create([
      {
        user: users[2]._id,
        title: "Pothole on Main Street",
        description: "Large pothole causing traffic hazard",
        location: {
          type: "Point",
          coordinates: [-74.006, 40.7128],
          address: "Main Street, New York, NY",
        },
        type: "hazard",
        severity: "medium",
      },
      {
        user: users[2]._id,
        title: "Car Accident",
        description: "Two cars collided at intersection",
        location: {
          type: "Point",
          coordinates: [-87.6298, 41.8781],
          address: "Michigan Ave, Chicago, IL",
        },
        type: "accident",
        severity: "high",
      },
    ]);

    // Create sample incidents
    const incidents = await Incident.create([
      {
        report: reports[0]._id,
        title: "Pothole Incident",
        description: "Road damage requiring repair",
        location: {
          type: "Point",
          coordinates: [-74.006, 40.7128],
          address: "Main Street, New York, NY",
        },
        type: "hazard",
        severity: "medium",
        status: "in-progress",
      },
      {
        report: reports[1]._id,
        title: "Traffic Accident",
        description: "Vehicle collision with injuries",
        location: {
          type: "Point",
          coordinates: [-87.6298, 41.8781],
          address: "Michigan Ave, Chicago, IL",
        },
        type: "accident",
        severity: "high",
        status: "resolved",
      },
    ]);

    // Create sample repairs
    await Repair.create([
      {
        title: "Pothole Repair",
        description: "Fill and resurface pothole",
        location: {
          type: "Point",
          coordinates: [-74.006, 40.7128],
          address: "Main Street, New York, NY",
        },
        status: "scheduled",
        priority: "medium",
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        incident: incidents[0]._id,
      },
    ]);

    console.log("Data seeded successfully");
    process.exit();
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedData();
