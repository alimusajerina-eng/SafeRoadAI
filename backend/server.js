require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const path = require("path");

const authRoutes = require("./routes/auth");
const reportRoutes = require("./routes/reports");
const incidentRoutes = require("./routes/incidents");
const repairRoutes = require("./routes/repairs");
const cameraRoutes = require("./routes/camera");

const errorHandler = require("./middleware/error");

const app = express();

connectDB()
  .then(() => {
    console.log("✅ Database initialized successfully");
  })
  .catch((err) => {
    console.error("⚠️ Database initialization failed:", err.message);
  });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5000",
    credentials: true,
  })
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/repairs", repairRoutes);
app.use("/api/camera", cameraRoutes);

app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/signin.html"));
});

app.use(errorHandler);

app.use("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

process.on("unhandledRejection", (err, promise) => {
  console.error(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
