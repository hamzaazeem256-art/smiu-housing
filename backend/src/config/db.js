require("dotenv").config();
const mongoose = require("mongoose");
const dns = require("dns");

// Some local routers/ISPs refuse SRV lookups used by mongodb+srv.
// Fallback to public resolvers so Atlas hostname discovery still works.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function connectDatabase() {
  const mongoUrl = process.env.MONGODB_URL;
  if (!mongoUrl) {
    throw new Error("MONGODB_URL is missing. Add it in backend/.env.");
  }

  await mongoose.connect(mongoUrl);
}

module.exports = { connectDatabase, mongoose };
