import mongoose from 'mongoose';

const careLinkSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    relation: { type: String, trim: true, default: 'Oila a’zosi' },
    approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CareLink = mongoose.model('CareLink', careLinkSchema);