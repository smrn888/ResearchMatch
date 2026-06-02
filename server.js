const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ۱. تنظیمات میان‌افزارها (Middleware)
app.use(cors()); // اجازه دادن به درخواست‌های مرورگر
app.use(express.json()); // فعال کردن قابلیت خواندن اطلاعات JSON ارسالی از فرانت‌اَند

// ۲. سرو کردن فایل‌های استاتیک فرانت‌اَند
// این خط باعث می‌شود تمام فایل‌های داخل پوشه public (مثل index.html, styles.css, کدهای js) مستقیماً روی دامنه اصلی لود شوند.
app.use(express.static('public'));

// ۳. مسیر اختصاصی برای ارتباط با هوش مصنوعی Claude (حالت دوگانه: آنلاین/دمو)
app.post('/api/claude', async (req, res) => {
  try {
    const { systemPrompt, userPrompt, maxTokens } = req.body;

    // بررسی اینکه آیا کلید واقعی تنظیم شده است یا خیر
    const hasInvalidKey = !process.env.ANTHROPIC_API_KEY || 
                          process.env.ANTHROPIC_API_KEY.includes('your_actual_api_key') || 
                          process.env.ANTHROPIC_API_KEY === '';

    // اگر کلید وجود نداشت، مستقیم پیام حالت دمو (FALLBACK) را می‌فرستیم تا فرانت‌اَند کرش نکند
    if (hasInvalidKey) {
      console.log("کلید هوش مصنوعی یافت نشد. برنامه روی حالت دمو (Fallback) اجرا می‌شود.");
      return res.json({ content: [{ text: "FALLBACK_MODE" }] });
    }

    // اگر کلید وجود داشت، درخواست به کلود فرستاده می‌شود
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: maxTokens || 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!response.ok) {
      // اگر در پاسخ کلود خطایی بود (مثلاً کلید اشتباه بود)، باز هم حالت دمو را فعال میکنیم
      return res.json({ content: [{ text: "FALLBACK_MODE" }] });
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('خطا در سرور:', error);
    // در صورت قطعی اینترنت یا هر خطایی، باز هم فرانت‌اَند به دمو متصل می‌شود
    res.json({ content: [{ text: "FALLBACK_MODE" }] });
  }
});

// ۴. روشن کردن سرور روی پورت تنظیم شده
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`سرور ResearchMatch روی پورت ${PORT} با موفقیت روشن شد.`);
});