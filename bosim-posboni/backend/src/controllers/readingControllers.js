import {
  createReading,
  getUserReadings,
  updateReading,
  deleteReading,
  getReadingStats,
} from '../services/readingService.js';

export const addReading = async (req, res, next) => {
  try {
    const reading = await createReading(req.user.id, req.body);
    res.status(201).json({ success: true, reading });
  } catch (err) {
    next(err);
  }
};

export const listReadings = async (req, res, next) => {
  try {
    const data = await getUserReadings(req.user.id, req.query);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

export const editReading = async (req, res, next) => {
  try {
    const reading = await updateReading(req.user.id, req.params.id, req.body);
    res.json({ success: true, reading });
  } catch (err) {
    next(err);
  }
};

export const removeReading = async (req, res, next) => {
  try {
    await deleteReading(req.user.id, req.params.id);
    res.json({ success: true, message: "Yozuv o'chirildi" });
  } catch (err) {
    next(err);
  }
};

export const statsReadings = async (req, res, next) => {
  try {
    const stats = await getReadingStats(req.user.id, req.query.days || 7);
    res.json({ success: true, stats });
  } catch (err) {
    next(err);
  }
};