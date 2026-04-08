import mongoose from "mongoose";

let databaseConnected = false;

export async function connectToDatabase(mongoUri) {
  if (!mongoUri) {
    databaseConnected = false;
    console.warn("MONGODB_URI is missing. Running ChatterUp in local fallback mode.");
    return false;
  }

  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(mongoUri, {
      dbName: process.env.MONGODB_DB || "chatterup"
    });

    databaseConnected = true;
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    databaseConnected = false;
    console.warn(`MongoDB connection failed. Running in local fallback mode: ${error.message}`);
    return false;
  }
}

export function isDatabaseConnected() {
  return databaseConnected;
}
