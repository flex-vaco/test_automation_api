import mongoose from "mongoose";

export const connectMongoDb = async () => {
  const url = process.env.MONGO_DB_URL;
  const dbName = 'test_automation';
  try {
    await mongoose.connect(url, {
      dbName: dbName,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Mongo Db connected to "+dbName);
  } catch(err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
}