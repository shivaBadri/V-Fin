import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const db = mongoose.connection.db;

const adminPassword = await bcrypt.hash("Admin@123", 10);
const agentPassword = await bcrypt.hash("Agent@123", 10);

await db.collection("users").deleteMany({});

await db.collection("users").insertMany([
  {
    name: "Admin",
    email: "admin@vfin.in",
    password: adminPassword,
    role: "admin",
    createdAt: new Date()
  },
  {
    name: "Agent",
    email: "agent@vfin.in",
    password: agentPassword,
    role: "agent",
    createdAt: new Date()
  }
]);

console.log("Users created successfully");
process.exit();