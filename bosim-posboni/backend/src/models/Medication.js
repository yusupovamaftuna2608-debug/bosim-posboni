import mongoose from 'mongoose';

const medicationSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdByRole: {
      type: String,
      enum: ['patient', 'caregiver', 'doctor'],
      default: 'patient',
    },
    prescribedByDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true }, // masalan: "5 mg"
    times: [{ type: String }], // masalan: ["08:00", "20:00"]
    isActive: { type: Boolean, default: true },

    logs: [
      {
        takenAt: { type: Date, default: Date.now },
        confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        confirmedByRole: {
          type: String,
          enum: ['patient', 'caregiver', 'doctor'],
          default: 'patient',
        },
        status: { type: String, enum: ['taken', 'skipped'], default: 'taken' },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Medication', medicationSchema);