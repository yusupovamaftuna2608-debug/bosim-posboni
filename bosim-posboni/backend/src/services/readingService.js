import Reading from '../models/Reading.js';
import User  from '../models/User.js';

export const calculateStatus = (systolic, diastolic, thresholds = {}) => {
  const maxSys = thresholds.maxSystolic || 140;
  const maxDia = thresholds.maxDiastolic || 90;
  const minSys = thresholds.minSystolic || 90;

  if (systolic >= maxSys || diastolic >= maxDia) return 'high';
  if (systolic < minSys || diastolic < 60) return 'low';
  if (systolic >= 120 || diastolic >= 80) return 'elevated';
  return 'normal';
};

export const createReading = async (userId, data) => {
  const { systolic, diastolic, pulse, note, measuredAt } = data;

  if (!systolic || !diastolic || !pulse) {
    const err = new Error('Sistolik, diastolik bosim va puls majburiy');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findById(userId);
  const status = calculateStatus(
    Number(systolic),
    Number(diastolic),
    user?.alertThresholds
  );

  const reading = await Reading.create({
    userId,
    systolic: Number(systolic),
    diastolic: Number(diastolic),
    pulse: Number(pulse),
    status,
    note: note ? String(note).trim() : '',
    measuredAt: measuredAt ? new Date(measuredAt) : new Date(),
  });

  return reading;
};

export const getUserReadings = async (userId, query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId };

  if (query.status && ['normal', 'elevated', 'high', 'low'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.from || query.to) {
    filter.measuredAt = {};
    if (query.from) filter.measuredAt.$gte = new Date(query.from);
    if (query.to) filter.measuredAt.$lte = new Date(query.to);
  }

  if (query.search) {
    const safeRegex = new RegExp(String(query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.note = safeRegex;
  }

  const [items, total] = await Promise.all([
    Reading.find(filter).sort({ measuredAt: -1 }).skip(skip).limit(limit),
    Reading.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const updateReading = async (userId, readingId, updates) => {
  const reading = await Reading.findOne({ _id: readingId, userId });
  if (!reading) {
    const err = new Error('Yozuv topilmadi');
    err.statusCode = 404;
    throw err;
  }

  if (updates.systolic !== undefined) reading.systolic = Number(updates.systolic);
  if (updates.diastolic !== undefined) reading.diastolic = Number(updates.diastolic);
  if (updates.pulse !== undefined) reading.pulse = Number(updates.pulse);
  if (updates.note !== undefined) reading.note = String(updates.note).trim();
  if (updates.measuredAt !== undefined) reading.measuredAt = new Date(updates.measuredAt);

  const user = await User.findById(userId);
  reading.status = calculateStatus(
    reading.systolic,
    reading.diastolic,
    user?.alertThresholds
  );

  await reading.save();
  return reading;
};

export const deleteReading = async (userId, readingId) => {
  const deleted = await Reading.findOneAndDelete({ _id: readingId, userId });
  if (!deleted) {
    const err = new Error('Yozuv topilmadi');
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

export const getReadingStats = async (userId, days = 7) => {
  const since = new Date();
  since.setDate(since.getDate() - Number(days));

  const readings = await Reading.find({
    userId,
    measuredAt: { $gte: since },
  }).sort({ measuredAt: 1 });

  if (!readings.length) {
    return {
      count: 0,
      avgSystolic: 0,
      avgDiastolic: 0,
      avgPulse: 0,
      maxSystolic: 0,
      minSystolic: 0,
      chart: [],
    };
  }

  const sum = readings.reduce(
    (acc, r) => {
      acc.sys += r.systolic;
      acc.dia += r.diastolic;
      acc.pulse += r.pulse;
      acc.maxSys = Math.max(acc.maxSys, r.systolic);
      acc.minSys = Math.min(acc.minSys, r.systolic);
      return acc;
    },
    { sys: 0, dia: 0, pulse: 0, maxSys: 0, minSys: Infinity }
  );

  return {
    count: readings.length,
    avgSystolic: Math.round(sum.sys / readings.length),
    avgDiastolic: Math.round(sum.dia / readings.length),
    avgPulse: Math.round(sum.pulse / readings.length),
    maxSystolic: sum.maxSys,
    minSystolic: sum.minSys,
    chart: readings.map((r) => ({
      id: r._id,
      systolic: r.systolic,
      diastolic: r.diastolic,
      pulse: r.pulse,
      status: r.status,
      measuredAt: r.measuredAt,
    })),
  };
};