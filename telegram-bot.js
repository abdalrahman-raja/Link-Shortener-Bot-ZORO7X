const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

if (!token) {
  console.error('❌ TELEGRAM_BOT_TOKEN غير موجود في متغيرات البيئة');
  console.error('❌ TELEGRAM_BOT_TOKEN not found in environment variables');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

console.log('🤖 بوت تيليجرام يعمل...');
console.log('🤖 Telegram bot is running...');

// Welcome message
const welcomeMessage = `
🔗 *مرحباً بك في بوت تقصير الروابط!*

*الأوامر المتاحة:*
/start - رسالة الترحيب
/help - المساعدة
/stats - إحصائيات البوت

*لتقصير رابط:*
أرسل الرابط مباشرة أو استخدم:
\`/shorten https://example.com وصف اختياري\`

*الميزات:*
✅ تقصير سريع للروابط
✅ وصف مخصص للروابط
✅ استخراج عنوان الصفحة تلقائياً
✅ إحصائيات النقرات
✅ دعم كامل للعربية

جرب إرسال أي رابط الآن! 🚀
`;

// Help message
const helpMessage = `
📚 *دليل الاستخدام:*

*تقصير رابط بسيط:*
\`https://google.com\`

*تقصير رابط مع وصف:*
\`/shorten https://google.com محرك البحث جوجل\`

*عرض الإحصائيات:*
\`/stats رمز_الرابط\`

*ملاحظات:*
• البوت يستخرج عنوان الصفحة تلقائياً
• يمكنك إضافة وصف مخصص
• جميع الروابط محفوظة ويمكن الوصول إليها
• الإحصائيات تتضمن عدد النقرات

*مثال كامل:*
\`/shorten https://github.com موقع GitHub للمطورين\`
`;

// Start command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name || 'صديقي';
  
  bot.sendMessage(chatId, `مرحباً ${firstName}! 👋\n\n${welcomeMessage}`, {
    parse_mode: 'Markdown'
  });
});

// Help command
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
});

// Stats command
bot.onText(/\/stats (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const shortCode = match[1].trim();

  try {
    const response = await axios.get(`${apiBaseUrl}/api/v1/stats/${shortCode}`);
    const data = response.data.data;

    const statsMessage = `
📊 *إحصائيات الرابط:*

🔗 *الرابط المقصر:* ${apiBaseUrl}/${data.short_code}
📝 *الوصف:* ${data.description}
🌐 *الرابط الأصلي:* ${data.original_url}
👆 *عدد النقرات:* ${data.click_count}
📅 *تاريخ الإنشاء:* ${new Date(data.created_at).toLocaleString('ar-SA')}

${data.title ? `📄 *العنوان:* ${data.title}` : ''}
    `;

    bot.sendMessage(chatId, statsMessage, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error fetching stats:', error);
    bot.sendMessage(chatId, '❌ لم يتم العثور على الرابط أو حدث خطأ في الخادم');
  }
});

// Shorten command
bot.onText(/\/shorten (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const input = match[1].trim();
  const parts = input.split(' ');
  const url = parts[0];
  const description = parts.slice(1).join(' ');

  await shortenUrl(chatId, url, description);
});

// Handle direct URL messages
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Skip if it's a command
  if (text && text.startsWith('/')) {
    return;
  }

  // Check if message contains URL
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = text ? text.match(urlRegex) : null;

  if (urls && urls.length > 0) {
    const url = urls[0];
    const description = text.replace(url, '').trim();
    await shortenUrl(chatId, url, description);
  }
});

// Function to shorten URL
async function shortenUrl(chatId, url, description = '') {
  try {
    // Send "processing" message
    const processingMsg = await bot.sendMessage(chatId, '⏳ جاري تقصير الرابط...');

    // Call API to shorten URL
    const response = await axios.post(`${apiBaseUrl}/api/v1/shorten`, {
      url: url,
      description: description
    });

    const data = response.data.data;

    // Delete processing message
    await bot.deleteMessage(chatId, processingMsg.message_id);

    // Send result
    const resultMessage = `
✅ *تم تقصير الرابط بنجاح!*

🔗 *الرابط المقصر:*
\`${data.short_url}\`

📝 *الوصف:* ${data.description}
${data.title ? `📄 *العنوان:* ${data.title}` : ''}
🌐 *الرابط الأصلي:* ${data.original_url}

*للحصول على الإحصائيات:*
\`/stats ${data.short_code}\`
    `;

    // Create inline keyboard
    const keyboard = {
      inline_keyboard: [
        [
          { text: '📊 الإحصائيات', callback_data: `stats_${data.short_code}` },
          { text: '📋 نسخ الرابط', callback_data: `copy_${data.short_url}` }
        ],
        [
          { text: '🌐 فتح الرابط', url: data.short_url }
        ]
      ]
    };

    bot.sendMessage(chatId, resultMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });

  } catch (error) {
    console.error('Error shortening URL:', error);
    
    let errorMessage = '❌ حدث خطأ أثناء تقصير الرابط';
    
    if (error.response && error.response.data && error.response.data.error) {
      errorMessage = `❌ ${error.response.data.error}`;
    } else if (error.message.includes('Invalid URL')) {
      errorMessage = '❌ الرابط غير صالح. تأكد من أن الرابط يبدأ بـ http:// أو https://';
    }

    bot.sendMessage(chatId, errorMessage);
  }
}

// Handle callback queries
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  if (data.startsWith('stats_')) {
    const shortCode = data.replace('stats_', '');
    try {
      const response = await axios.get(`${apiBaseUrl}/api/v1/stats/${shortCode}`);
      const urlData = response.data.data;

      const statsMessage = `
📊 *إحصائيات الرابط:*

🔗 *الرابط المقصر:* ${apiBaseUrl}/${urlData.short_code}
📝 *الوصف:* ${urlData.description}
👆 *عدد النقرات:* ${urlData.click_count}
📅 *تاريخ الإنشاء:* ${new Date(urlData.created_at).toLocaleString('ar-SA')}
      `;

      bot.answerCallbackQuery(query.id);
      bot.sendMessage(chatId, statsMessage, { parse_mode: 'Markdown' });
    } catch (error) {
      bot.answerCallbackQuery(query.id, { text: '❌ فشل في جلب الإحصائيات' });
    }
  } else if (data.startsWith('copy_')) {
    const url = data.replace('copy_', '');
    bot.answerCallbackQuery(query.id, { 
      text: `تم نسخ الرابط: ${url}`,
      show_alert: true 
    });
  }
});

// Error handling
bot.on('error', (error) => {
  console.error('Telegram Bot Error:', error);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 إيقاف البوت...');
  console.log('\n🛑 Stopping bot...');
  bot.stopPolling();
  process.exit(0);
});

module.exports = bot;