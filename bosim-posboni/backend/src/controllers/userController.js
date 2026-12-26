import { User } from '../models/User.js';

export const linkTelegram = async (req, res, next) => {
  try {
    const { telegramChatId } = req.body;
    if (!telegramChatId) {
      const err = new Error('telegramChatId majburiy');
      err.statusCode = 400;
      throw err;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { telegramChatId: String(telegramChatId).trim() },
      { new: true }
    ).select('-passwordHash -refreshTokenHash');

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const updateThresholds = async (req, res, next) => {
  try {
    const { maxSystolic, maxDiastolic, minSystolic } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        alertThresholds: {
          maxSystolic: Number(maxSystolic) || 140,
          maxDiastolic: Number(maxDiastolic) || 90,
          minSystolic: Number(minSystolic) || 90,
        },
      },
      { new: true }
    ).select('-passwordHash -refreshTokenHash');

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};