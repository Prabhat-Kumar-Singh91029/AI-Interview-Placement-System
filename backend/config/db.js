const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Modern mongoose defaults are suitable
    });

    console.log(`[MongoDB Connected]: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    console.error('Please ensure your local MongoDB service is running or provide a valid Atlas MONGO_URI in .env');
    // We do not crash the entire process immediately so developers can inspect and fix credentials
  }
};

module.exports = connectDB;
