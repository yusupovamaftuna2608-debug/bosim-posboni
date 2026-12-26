import { Medication } from '../models/Medication.js';

export const listMedications = async (req, res, next) => {
  try {
    const medications = await Medication.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, medications });
  } catch (err) {
    next(err);
  }
};

export const createMedication = async (req, res, next) => {
  try {
    const { name, dosage, scheduleTimes, notes } = req.body;
    if (!name || !dosage) {
      const err = new Error('Dori nomi va dozasi majburiy');
      err.statusCode = 400;
      throw err;
    }

    const medication = await Medication.create({
      userId: req.user.id,
      name: String(name).trim(),
      dosage: String(dosage).trim(),
      scheduleTimes: Array.isArray(scheduleTimes) ? scheduleTimes : [],
      notes: notes ? String(notes).trim() : '',
    });

    res.status(201).json({ success: true, medication });
  } catch (err) {
    next(err);
  }
};

export const logMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!medication) {
      const err = new Error('Dori topilmadi');
      err.statusCode = 404;
      throw err;
    }

    const status = req.body.status === 'skipped' ? 'skipped' : 'taken';
    medication.logs.push({ status, takenAt: new Date() });
    await medication.save();

    res.json({ success: true, medication });
  } catch (err) {
    next(err);
  }
};

export const deleteMedication = async (req, res, next) => {
  try {
    const deleted = await Medication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!deleted) {
      const err = new Error('Dori topilmadi');
      err.statusCode = 404;
      throw err;
    }
    res.json({ success: true, message: "Dori o'chirildi" });
  } catch (err) {
    next(err);
  }
};