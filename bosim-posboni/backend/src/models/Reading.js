import mongoose from "mongoose";

const readingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    systolic: {
      type: Number,
      required: true,
    },
    diastolic: {
      type: Number,
      required: true,
    },
    pulse: {
      type: Number,
    },
    note: {
      type: String,
      trim: true,
    },
    measuredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Reading = mongoose.model("Reading", readingSchema);
export default Reading;