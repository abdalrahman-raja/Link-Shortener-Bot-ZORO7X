# دليل النشر على Render.com

## الخطوات المطلوبة للنشر

### 1. إعداد البوت في تليجرام

1. افتح تليجرام وابحث عن `@BotFather`
2. أرسل `/newbot`
3. اختر اسماً لبوتك (مثل: "رابطي المختصر")
4. اختر username للبوت (يجب أن ينتهي بـ bot، مثل: `my_url_shortener_bot`)
5. احفظ الـ Bot Token الذي سيرسله لك BotFather

### 2. رفع المشروع على GitHub

1. أنشئ repository جديد على GitHub
2. ارفع جميع ملفات المشروع

### 3. النشر على Render.com

1. سجل في [Render.com](https://render.com)
2. اضغط "New" ثم "Web Service"
3. اربط حساب GitHub الخاص بك
4. اختر repository المشروع
5. استخدم الإعدادات التالية:

**الإعدادات الأساسية:**
- **Name**: `url-shortener-bot`
- **Environment**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

**متغيرات البيئة (Environment Variables):**
```
DATABASE_URL = [سيتم إنشاؤها تلقائياً عند إضافة قاعدة البيانات]
TELEGRAM_BOT_TOKEN = [التوكن من BotFather]
API_BASE_URL = https://your-app-name.onrender.com
PROJECT_NAME = URL Shortener
API_V1_STR = /api/v1
```

### 4. إضافة قاعدة البيانات

1. في لوحة تحكم Render، اضغط "New" ثم "PostgreSQL"
2. أنشئ قاعدة بيانات جديدة
3. بعد الإنشاء، انسخ الـ Internal Database URL
4. أضفها كمتغير بيئة `DATABASE_URL` في Web Service

### 5. تفعيل البوت

1. بعد نشر المشروع بنجاح، افتح رابط تطبيقك
2. تأكد من أن الـ health check يعمل: `https://your-app.onrender.com/health`
3. ابحث عن بوتك في تليجرام وأرسل `/start`

## استخدام البوت

1. أرسل أي رابط للبوت
2. البوت سيطلب منك وصفاً للرابط
3. البوت سيطلب منك رابط صورة مصغرة (أو أرسل "تخطي")
4. البوت سيرسل لك الرابط المختصر مع رابط المعاينة

## اختبار المشروع محلياً

```bash
# تثبيت المتطلبات
pip install -r requirements.txt

# تشغيل الخادم
uvicorn app.main:app --reload

# في terminal آخر، تشغيل البوت
export TELEGRAM_BOT_TOKEN=your_token_here
python start_bot.py
```

## الميزات المتاحة

- ✅ تقصير الروابط مع كود فريد
- ✅ إضافة وصف مخصص للروابط
- ✅ إضافة صور مصغرة للروابط
- ✅ بوت تليجرام تفاعلي
- ✅ صفحة معاينة جميلة بالعربية
- ✅ إحصائيات النقرات
- ✅ API مفتوح للاستخدام
- ✅ قاعدة بيانات PostgreSQL للإنتاج

## روابط مهمة

- الوثائق التفاعلية: `https://your-app.onrender.com/docs`
- فحص الحالة: `https://your-app.onrender.com/health`
- إحصائيات الرابط: `https://your-app.onrender.com/{short_code}/stats`
- معاينة الرابط: `https://your-app.onrender.com/{short_code}/preview`