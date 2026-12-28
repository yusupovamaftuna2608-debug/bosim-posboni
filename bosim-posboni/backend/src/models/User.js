import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },

    // Rollar: bemor, yaqin, shifokor
    role: {
      type: String,
      enum: ['patient', 'caregiver', 'doctor'],
      default: 'patient',
      index: true,
    },

    // Telegram integratsiyasi
    telegramChatId: { type: String, default: null, index: true },
    telegramUsername: { type: String, default: null },

    // Faqat doctor roli uchun foydali maydonlar
    doctorInfo: {
      specialization: { type: String, default: '' },
      clinic: { type: String, default: '' },
      licenseNumber: { type: String, default: '' },
      isVerified: { type: Boolean, default: false },
    },

    // Bosim chegaralari (bemor uchun)
    thresholds: {
      systolicHigh: { type: Number, default: 140 },
      diastolicHigh: { type: Number, default: 90 },
      systolicCritical: { type: Number, default: 180 },
      diastolicCritical: { type: Number, default: 120 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);