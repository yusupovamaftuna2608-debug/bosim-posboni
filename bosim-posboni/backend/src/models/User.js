import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["patient", "caregiver", "admin"],
      default: "patient",
    },
    alertThresholds: {
      systolicHigh: {
        type: Number,
        default: 140,
      },
      diastolicHigh: {
        type: Number,
        default: 90,
      },
      pulseHigh: {
        type: Number,
        default: 100,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model("User", userSchema);
export default User;