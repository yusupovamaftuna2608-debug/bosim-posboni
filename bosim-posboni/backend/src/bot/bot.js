import { Telegraf } from 'telegraf';
import User from '../models/User.js';
import Reading from '../models/Reading.js';
import Medication from '../models/Medication.js';
import CareLink from '../models/CareLink.js';



export function registerBotHandlers(bot) {
  // Yordamchi: chatId bo‘yicha foydalanuvchini topish
  async function getUserByChatId(chatId) {
    return User.findOne({ telegramChatId: String(chatId) });
  }

  // Bemorning faol yaqinlari va shifokorlarini olish
  async function getAlertRecipients(patientId) {
    const links = await CareLink.find({
      patientId,
      status: 'active',
      'permissions.canReceiveSos': true,
    }).populate('linkedUserId', 'name role telegramChatId');

    return links
      .map((l) => l.linkedUserId)
      .filter((u) => u && u.telegramChatId);
  }

  // /start — rolga mos xush kelibsiz
  bot.start(async (ctx) => {
    const chatId = String(ctx.chat.id);
    const user = await getUserByChatId(chatId);

    if (!user) {
      return ctx.reply(
        'Bosim Posboni botiga xush kelibsiz! Avval sayt profilida Telegram Chat ID ni ulang: ' + chatId
      );
    }

    if (user.role === 'doctor') {
      return ctx.reply(
        `Assalomu alaykum, Dr. ${user.name} (Shifokor).\n` +
          'Buyruqlar: /bemorlar — biriktirilgan bemorlar, /ogir — og‘ir holatlar.'
      );
    }

    const roleLabel = user.role === 'caregiver' ? 'Yaqin (Caregiver)' : 'Bemor (Patient)';
    return ctx.reply(
      `Assalomu alaykum, ${user.name} (${roleLabel}).\n` +
        'Buyruqlar:\n' +
        '• /bosim 140 90 78 — bosim kiritish\n' +
        '• /dori Paracetamol 500mg 08:00,20:00 — dori qo‘shish\n' +
        '• /yaqin email@example.com — yaqin/shifokor biriktirish\n' +
        '• /sos — shoshilinch yordam chaqiruvi'
    );
  });

  // /bosim <systolic> <diastolic> [pulse]
  bot.command('bosim', async (ctx) => {
    const user = await getUserByChatId(ctx.chat.id);
    if (!user) return ctx.reply('Avval akkauntingizni saytda ulang.');

    const parts = ctx.message.text.trim().split(/\s+/);
    const systolic = Number(parts[1]);
    const diastolic = Number(parts[2]);
    const pulse = parts[3] ? Number(parts[3]) : null;

    if (!systolic || !diastolic) {
      return ctx.reply('Namuna: /bosim 135 85 72');
    }

    const patientId = user._id;
    const isCritical =
      systolic >= (user.thresholds?.systolicCritical ?? 180) ||
      diastolic >= (user.thresholds?.diastolicCritical ?? 120);
    const isHigh =
      systolic >= (user.thresholds?.systolicHigh ?? 140) ||
      diastolic >= (user.thresholds?.diastolicHigh ?? 90);

    const status = isCritical ? 'critical' : isHigh ? 'high' : 'normal';

    await Reading.create({
      patientId,
      recordedBy: user._id,
      recordedByRole: user.role,
      source: 'telegram',
      systolic,
      diastolic,
      pulse,
      status,
      isCritical,
      sosTriggered: isCritical,
    });

    await ctx.reply(`Saqlandi: ${systolic}/${diastolic} mmHg (holat: ${status}).`);

    if (isCritical) {
      const recipients = await getAlertRecipients(patientId);
      for (const r of recipients) {
        await bot.telegram.sendMessage(
          r.telegramChatId,
          `🚨 OG‘IR HOLAT! Bemor ${user.name} bosimi ${systolic}/${diastolic} mmHg. Zudlik bilan bog‘laning yoki 103 ga murojaat qiling.`
        );
      }
    }
  });

  // /dori <nomi> <doza> <vaqtlar>
  bot.command('dori', async (ctx) => {
    const user = await getUserByChatId(ctx.chat.id);
    if (!user) return ctx.reply('Avval akkauntingizni saytda ulang.');
    if (user.role === 'doctor') return ctx.reply('Shifokor dori tayinlashni sayt panelidan kiriting.');

    const raw = ctx.message.text.replace(/^\/dori\s*/i, '').trim();
    const [name, dosage, timesRaw] = raw.split(/\s+/);
    if (!name || !dosage) {
      return ctx.reply('Namuna: /dori Lozartan 50mg 08:00,20:00');
    }

    const times = timesRaw ? timesRaw.split(',').map((t) => t.trim()) : ['09:00'];

    await Medication.create({
      patientId: user._id,
      createdBy: user._id,
      createdByRole: user.role,
      name,
      dosage,
      times,
    });

    return ctx.reply(`Dori qo‘shildi: ${name} (${dosage}) — ${times.join(', ')}`);
  });

  // /yaqin <email>
  bot.command('yaqin', async (ctx) => {
    const user = await getUserByChatId(ctx.chat.id);
    if (!user) return ctx.reply('Avval akkauntingizni saytda ulang.');

    const email = ctx.message.text.trim().split(/\s+/)[1]?.toLowerCase();
    if (!email) return ctx.reply('Namuna: /yaqin yaqin@gmail.com');

    const target = await User.findOne({ email });
    if (!target) return ctx.reply('Bu email bilan foydalanuvchi topilmadi.');

    const relationRole = target.role === 'doctor' ? 'doctor' : 'caregiver';

    await CareLink.findOneAndUpdate(
      { patientId: user._id, linkedUserId: target._id, relationRole },
      {
        status: 'active',
        permissions: {
          canViewReadings: true,
          canAddReadings: true,
          canManageMedications: relationRole === 'doctor',
          canReceiveSos: true,
        },
      },
      { upsert: true, new: true }
    );

    return ctx.reply(`${target.name} (${relationRole}) muvaffaqiyatli biriktirildi.`);
  });

  // /sos — shoshilinch yordam
  bot.command('sos', async (ctx) => {
    const user = await getUserByChatId(ctx.chat.id);
    if (!user) return ctx.reply('Avval akkauntingizni saytda ulang.');

    const recipients = await getAlertRecipients(user._id);
    for (const r of recipients) {
      await bot.telegram.sendMessage(
        r.telegramChatId,
        `🆘 SOS CHAQIRUV! ${user.name} yordam so‘ramoqda. Tez yordam: 103.`
      );
    }
    return ctx.reply(`SOS xabari ${recipients.length} ta yaqin/shifokorga yuborildi. Zarurat bo‘lsa 103 ga qo‘ng‘iroq qiling.`);
  });

  // Shifokor uchun: /bemorlar
  bot.command('bemorlar', async (ctx) => {
    const doctor = await getUserByChatId(ctx.chat.id);
    if (!doctor || doctor.role !== 'doctor') {
      return ctx.reply('Bu buyruq faqat shifokor akkaunti uchun.');
    }

    const links = await CareLink.find({
      linkedUserId: doctor._id,
      relationRole: 'doctor',
      status: 'active',
    }).populate('patientId', 'name email');

    if (!links.length) return ctx.reply('Sizga hali bemor biriktirilmagan.');

    const list = links.map((l, i) => `${i + 1}. ${l.patientId?.name || 'Bemor'}`).join('\n');
    return ctx.reply(`Biriktirilgan bemorlar:\n${list}`);
  });
}

export function initBot() {
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.warn('BOT_TOKEN topilmadi, Telegram bot ishga tushirilmadi.');
    return null;
  }

  const bot = new Telegraf(token);
  registerBotHandlers(bot);

  bot.launch().catch((err) => {
    console.error('Telegram bot xatosi:', err.message);
  });

  bot.command('sos', async (ctx) => {
  try {
    const user = await getUserByChatId(ctx.chat.id);
    if (!user) {
      return ctx.reply(`Avval akkauntingizni saytda ulang. Sizning Chat ID: ${ctx.chat.id}`);
    }

    const recipients = await getAlertRecipients(user._id);
    console.log('SOS bosildi:', user.name, '| Qabul qiluvchilar:', recipients.length);

    if (!recipients.length) {
      return ctx.reply(
        'Sizga biriktirilgan (va Telegram ID ulangan) yaqin yoki shifokor topilmadi. Avval /yaqin email@gmail.com qiling.'
      );
    }

    let sent = 0;
    for (const r of recipients) {
      try {
        await bot.telegram.sendMessage(
          r.telegramChatId,
          `🆘 SOS CHAQIRUV! ${user.name} yordam so‘ramoqda. Tez yordam: 103.`
        );
        sent++;
      } catch (err) {
        console.error(`${r.name} ga yuborishda xato:`, err.message);
      }
    }

    return ctx.reply(`SOS xabari ${sent} ta yaqin/shifokorga yuborildi. Zarurat bo‘lsa 103 ga qo‘ng‘iroq qiling.`);
  } catch (err) {
    console.error('/sos umumiy xato:', err.message);
    return ctx.reply('SOS yuborishda texnik xato yuz berdi.');
  }
});

  return bot;
}