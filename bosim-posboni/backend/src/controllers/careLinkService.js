import crypto from 'crypto';
import { CareLink } from '../models/CareLink.js';
import { Reading } from '../models/Reading.js';

export const createInviteCode = async (patientId, relation) => {
  const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase(); // masalan: "9A4F12"

  const link = await CareLink.create({
    patientId,
    inviteCode,
    relation: relation ? String(relation).trim() : "Oila a'zosi",
    approved: false,
  });

  return link;
};

export const acceptInviteCode = async (caregiverId, inviteCode) => {
  const cleanCode = String(inviteCode || '').trim().toUpperCase();
  if (!cleanCode) {
    const err = new Error('Taklif kodini kiriting');
    err.statusCode = 400;
    throw err;
  }

  const link = await CareLink.findOne({ inviteCode: cleanCode });
  if (!link) {
    const err = new Error('Bunday taklif kodi topilmadi');
    err.statusCode = 404;
    throw err;
  }

  if (link.patientId.toString() === caregiverId.toString()) {
    const err = new Error("O'zingizga o'zingiz ulana olmaysiz");
    err.statusCode = 400;
    throw err;
  }

  link.caregiverId = caregiverId;
  link.approved = true;
  await link.save();

  return link;
};

export const getMyCareLinks = async (userId) => {
  const [asPatient, asCaregiver] = await Promise.all([
    CareLink.find({ patientId: userId }).populate('caregiverId', 'name phone role'),
    CareLink.find({ caregiverId: userId, approved: true }).populate(
      'patientId',
      'name phone alertThresholds'
    ),
  ]);

  return { asPatient, asCaregiver };
};

export const getPatientReadingsForCaregiver = async (caregiverId, patientId, query = {}) => {
  const link = await CareLink.findOne({
    patientId,
    caregiverId,
    approved: true,
  });

  if (!link) {
    const err = new Error("Bu bemorning ma'lumotlarini ko'rishga ruxsat yo'q");
    err.statusCode = 403;
    throw err;
  }

  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 20));
  const readings = await Reading.find({ userId: patientId })
    .sort({ measuredAt: -1 })
    .limit(limit);

  return readings;
};