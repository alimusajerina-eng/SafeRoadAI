const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

const connectDB = async () => {
  try {
    // Use in-memory MongoDB for development/testing when MONGO_URI is not set
    if (process.env.NODE_ENV === "development" && !process.env.MONGO_URI) {
      try {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();

        const conn = await mongoose.connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log(`Connected to in-memory MongoDB`);
        return conn;
      } catch (memError) {
        console.error("Failed to start MongoDB Memory Server:", memError.message);
      }
    }

    // Use external MongoDB if MONGO_URI is provided
    let mongoURI =
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/saferoad";
    mongoURI = mongoURI.replace("mongodb://localhost:", "mongodb://127.0.0.1:");

    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`Connected to MongoDB`);
    return conn;
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
  }
};

// Cleanup function
const closeDB = async () => {
  try {
    if (mongoServer) {
      await mongoServer.stop();
    }
    await mongoose.disconnect();
  } catch (error) {
    console.error("Error closing database:", error.message);
  }
};

module.exports = connectDB;
module.exports.closeDB = closeDB;
