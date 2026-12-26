import mongoose from 'mongoose';

const medicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    dosage: { type: String, required: true, trim: true, maxlength: 50 }, // masalan: "1 tabletka" yoki "5 mg"
    scheduleTimes: [{ type: String, trim: true }], // masalan: ["08:00", "20:00"]
    notes: { type: String, trim: true, maxlength: 250 },
    isActive: { type: Boolean, default: true },
    logs: [
      {
        takenAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['taken', 'skipped'], default: 'taken' },
      },
    ],
  },
  { timestamps: true }
);

export const Medication = mongoose.model('Medication', medicationSchema);