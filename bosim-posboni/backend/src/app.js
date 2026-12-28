import "dotenv/config";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";
import mongoose from "mongoose";
import readingRoutes from "./routes/readingRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import careLinkRoutes from "./routes/careLinkRoutes.js";
import medicationRoutes from "./routes/medicationRoutes.js";
import { initBot } from "./bot/bot.js";


initBot();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Agar alohida authRoutes.js fayli yo‘q bo‘lsa, /api/auth ham userRoutes ga ulanadi
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/care-links", careLinkRoutes);
app.use("/api/medications", medicationRoutes);

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.log("MONGO_URI topilmadi (.env faylni tekshiring)");
    return;
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB ulandi");
};

const startServer = async () => {
  try {
    await connectDB();
    if (typeof initBot === "function") {
      initBot();
    }
    app.listen(PORT, () => {
      console.log(`Server ${PORT}-portda ishga tushdi`);
    });
  } catch (err) {
    console.error("Serverni ishga tushirishda xato:", err.message);
  }
};

startServer();