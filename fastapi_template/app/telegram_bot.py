import asyncio
import logging
from telegram import Update
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes
import httpx
import os
from urllib.parse import urlparse
import re

# Configure logging
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)

# Bot configuration
BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000")

# User states
USER_STATES = {}
WAITING_FOR_DESCRIPTION = "waiting_description"
WAITING_FOR_THUMBNAIL = "waiting_thumbnail"

def is_valid_url(url):
    """Check if URL is valid"""
    try:
        result = urlparse(url)
        return all([result.scheme, result.netloc])
    except:
        return False

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start command handler"""
    welcome_message = """
🔗 أهلاً بك في بوت تقصير الروابط!

📝 كيفية الاستخدام:
1. أرسل لي الرابط الذي تريد تقصيره
2. سأطلب منك وصفاً للرابط
3. سأطلب منك رابط الصورة المصغرة
4. سأرسل لك الرابط المختصر جاهزاً!

أرسل أي رابط للبدء 🚀
    """
    await update.message.reply_text(welcome_message)

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle incoming messages"""
    user_id = update.effective_user.id
    message_text = update.message.text
    
    # Check if user is in a specific state
    if user_id in USER_STATES:
        state_data = USER_STATES[user_id]
        
        if state_data["state"] == WAITING_FOR_DESCRIPTION:
            # User sent description
            state_data["description"] = message_text
            state_data["state"] = WAITING_FOR_THUMBNAIL
            
            await update.message.reply_text(
                "✅ تم حفظ الوصف!\n\n"
                "📸 الآن أرسل لي رابط الصورة المصغرة:\n"
                "(يمكنك إرسال 'تخطي' إذا لم تريد إضافة صورة)"
            )
            return
            
        elif state_data["state"] == WAITING_FOR_THUMBNAIL:
            # User sent thumbnail URL or skip
            thumbnail_url = None
            if message_text.lower() not in ['تخطي', 'skip']:
                if is_valid_url(message_text):
                    thumbnail_url = message_text
                else:
                    await update.message.reply_text(
                        "❌ رابط الصورة غير صحيح!\n"
                        "أرسل رابط صحيح أو 'تخطي' لتجاهل الصورة"
                    )
                    return
            
            # Create shortened URL
            await create_shortened_url(
                update, 
                state_data["original_url"], 
                state_data["description"], 
                thumbnail_url
            )
            
            # Clear user state
            del USER_STATES[user_id]
            return
    
    # Check if message is a URL
    if is_valid_url(message_text):
        # Start URL shortening process
        USER_STATES[user_id] = {
            "state": WAITING_FOR_DESCRIPTION,
            "original_url": message_text,
            "description": None,
            "thumbnail_url": None
        }
        
        await update.message.reply_text(
            "🔗 تم استلام الرابط!\n\n"
            "📝 الآن أرسل لي الوصف الذي تريد عرضه للرابط:"
        )
    else:
        await update.message.reply_text(
            "❌ هذا ليس رابطاً صحيحاً!\n"
            "أرسل رابطاً صحيحاً للبدء (مثل: https://example.com)"
        )

async def create_shortened_url(update: Update, original_url: str, description: str, thumbnail_url: str = None):
    """Create shortened URL via API"""
    try:
        await update.message.reply_text("⏳ جاري تقصير الرابط...")
        
        async with httpx.AsyncClient() as client:
            payload = {
                "original_url": original_url,
                "description": description
            }
            if thumbnail_url:
                payload["thumbnail_url"] = thumbnail_url
                
            response = await client.post(
                f"{API_BASE_URL}/api/v1/shorten",
                json=payload,
                timeout=30.0
            )
            
            if response.status_code == 200:
                data = response.json()
                short_url = data["short_url"]
                preview_url = f"{short_url}/preview"
                
                success_message = f"""
✅ تم تقصير الرابط بنجاح!

🔗 الرابط المختصر: {short_url}
👁 رابط المعاينة: {preview_url}

📊 معلومات الرابط:
• الرابط الأصلي: {original_url}
• الوصف: {description}
{f"• الصورة المصغرة: {thumbnail_url}" if thumbnail_url else ""}

✨ يمكنك الآن مشاركة الرابط المختصر!
                """
                
                await update.message.reply_text(success_message)
            else:
                await update.message.reply_text(
                    f"❌ حدث خطأ في تقصير الرابط!\n"
                    f"كود الخطأ: {response.status_code}"
                )
                
    except Exception as e:
        logging.error(f"Error creating shortened URL: {e}")
        await update.message.reply_text(
            "❌ حدث خطأ في الاتصال بالخادم!\n"
            "يرجى المحاولة مرة أخرى لاحقاً."
        )

def run_bot():
    """Run the Telegram bot"""
    if not BOT_TOKEN:
        logging.error("TELEGRAM_BOT_TOKEN not set!")
        return
    
    # Create application
    application = Application.builder().token(BOT_TOKEN).build()
    
    # Add handlers
    application.add_handler(CommandHandler("start", start))
    application.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    
    # Run bot
    logging.info("Starting Telegram bot...")
    application.run_polling(drop_pending_updates=True)

if __name__ == "__main__":
    run_bot()