import { Telegraf } from 'telegraf';
import { User } from '../models/User.js';
import { CareLink } from '../models/CareLink.js';
import { createReading } from '../services/readingService.js';

let botInstance = null;

const statusLabels = {
  normal: "Me'yorda",
  elevated: 'Biroz yuqori',
  high: 'Yuqori',
  low: 'Past',
};

export const initBot = () => {
  if (!process.env.BOT_TOKEN) {
    console.warn("BOT_TOKEN topilmadi — Telegram bot ishga tushirilmadi");
    return null;
  }

  const bot = new Telegraf(process.env.BOT_TOKEN);

  bot.start(async (ctx) => {
    const chatId = String(ctx.chat.id);
    const user = await User.findOne({ telegramChatId: chatId });

    const welcomeText = user
      ? `Salom, ${user.name}! Akkauntingiz ulangan.\n\nBuyruqlar:\n• /bosim 120 80 72 — bosim va pulsni yozish\n• /oxirgi — oxirgi ko'rsatkich`
      : `Salom! Bu **Bosim Posboni** boti.\n\nAkkauntingizni ulash uchun saytdagi **Profil** bo'limiga quyidagi Chat ID ni kiriting:\n\`${chatId}\``;

    await ctx.reply(welcomeText, { parse_mode: 'Markdown' });
  });

  bot.command('bosim', async (ctx) => {
    const chatId = String(ctx.chat.id);
    const user = await User.findOne({ telegramChatId: chatId });

    if (!user) {
      return ctx.reply(
        `Avval akkauntingizni ulang. Chat ID: ${chatId}`
      );
    }

    const parts = ctx.message.text.trim().split(/\s+/).slice(1);
    const [systolic, diastolic, pulse] = parts.map(Number);

    if (!systolic || !diastolic || !pulse) {
      return ctx.reply(
        "Format noto'g'ri. Namuna:\n/bosim 125 82 74"
      );
    }

    try {
      const reading = await createReading(user._id, {
        systolic,
        diastolic,
        pulse,
        note: 'Telegram bot orqali kiritildi',
      });

      const label = statusLabels[reading.status] || reading.status;
      await ctx.reply(
        `Saqlandi: ${reading.systolic}/${reading.diastolic}, puls ${reading.pulse}\nHolat: ${label}`
      );

      if (reading.status === 'high' || reading.status === 'low') {
        await notifyCaregivers(user, reading);
      }
    } catch (err) {
      await ctx.reply(`Xatolik: ${err.message}`);
    }
  });

  bot.command('oxirgi', async (ctx) => {
    const chatId = String(ctx.chat.id);
    const user = await User.findOne({ telegramChatId: chatId });
    if (!user) {
      return ctx.reply(`Avval akkauntingizni ulang. Chat ID: ${chatId}`);
    }

    const { Reading } = await import('../models/Reading.js');
    const last = await Reading.findOne({ userId: user._id }).sort({ measuredAt: -1 });

    if (!last) {
      return ctx.reply("Hali o'lchov yozuvlari yo'q.");
    }

    const label = statusLabels[last.status] || last.status;
    await ctx.reply(
      `Oxirgi ko'rsatkich:\nBosim: ${last.systolic}/${last.diastolic}\nPuls: ${last.pulse}\nHolat: ${label}`
    );
  });

  bot.launch().then(() => {
    console.log('Telegram bot ishga tushdi');
  });

  botInstance = bot;
  return bot;
};

export const notifyCaregivers = async (patient, reading) => {
  if (!botInstance) return;

  const links = await CareLink.find({
    patientId: patient._id,
    approved: true,
    caregiverId: { $ne: null },
  }).populate('caregiverId', 'name telegramChatId');

  const label = statusLabels[reading.status] || reading.status;
  const alertMessage =
    `Ogohlantirish: ${patient.name} da ko'rsatkich o'zgardi.\n` +
    `Bosim: ${reading.systolic}/${reading.diastolic}, puls: ${reading.pulse}\n` +
    `Holat: ${label}`;

  for (const link of links) {
    const cgChatId = link.caregiverId?.telegramChatId;
    if (cgChatId) {
      try {
        await botInstance.telegram.sendMessage(cgChatId, alertMessage);
      } catch (err) {
        console.error('Yaqinga xabar yuborishda xato:', err.message);
      }
    }
  }
};