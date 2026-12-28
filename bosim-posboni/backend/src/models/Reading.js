import mongoose from 'mongoose';

const readingSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recordedByRole: {
      type: String,
      enum: ['patient', 'caregiver', 'doctor'],
      default: 'patient',
    },
    source: {
      type: String,
      enum: ['web', 'telegram', 'doctor'],
      default: 'web',
    },

    systolic: { type: Number, required: true },
    diastolic: { type: Number, required: true },
    pulse: { type: Number, default: null },

    status: {
      type: String,
      enum: ['normal', 'elevated', 'high', 'critical'],
      default: 'normal',
      index: true,
    },
    isCritical: { type: Boolean, default: false, index: true },
    sosTriggered: { type: Boolean, default: false },

    // Shifokor izohi va ko‘rib chiqish
    reviewedByDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    doctorNote: { type: String, default: '' },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Reading', readingSchema);