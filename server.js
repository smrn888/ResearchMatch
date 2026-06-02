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

// ۳. مسیر اختصاصی برای ارتباط با هوش مصنوعی Claude
app.post('/api/claude', async (req, res) => {
  try {
    // دریافت اطلاعات ارسال شده از تابع callClaude در فرانت‌اَند
    const { systemPrompt, userPrompt, maxTokens } = req.body;

    // ارسال درخواست به سرور اصلی Anthropic با استفاده از کلید مخفی در سرور
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY, // کلید کاملاً امن است و کاربر آن را نمی‌بیند
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: maxTokens || 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    // اگر سرور Anthropic خطایی داد، آن را به فرانت‌اَند پاس می‌دهیم
    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json(errorData);
    }

    // گرفتن پاسخ موفقیت‌آمیز و فرستادن آن برای فرانت‌اَند
    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('سرور با خطا مواجه شد:', error);
    res.status(500).json({ error: 'خطای داخلی سرور در ارتباط با هوش مصنوعی' });
  }
});

// ۴. روشن کردن سرور روی پورت تنظیم شده
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`سرور ResearchMatch روی پورت ${PORT} با موفقیت روشن شد.`);
});