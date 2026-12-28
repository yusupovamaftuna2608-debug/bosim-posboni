import mongoose from 'mongoose';

const careLinkSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    linkedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    // Bog‘langan shaxsning roli
    relationRole: {
      type: String,
      enum: ['caregiver', 'doctor'],
      default: 'caregiver',
      index: true,
    },

    status: {
      type: String,
      enum: ['pending', 'active', 'revoked'],
      default: 'pending',
    },

    permissions: {
      canViewReadings: { type: Boolean, default: true },
      canAddReadings: { type: Boolean, default: true },
      canManageMedications: { type: Boolean, default: false }, // doctor uchun true qilish mumkin
      canReceiveSos: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

careLinkSchema.index({ patientId: 1, linkedUserId: 1, relationRole: 1 }, { unique: true });

export default mongoose.model('CareLink', careLinkSchema);