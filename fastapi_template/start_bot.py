#!/usr/bin/env python3
"""
Standalone script to run the Telegram bot
Usage: python start_bot.py
"""
import os
import sys
import asyncio
from pathlib import Path

# Add the current directory to Python path
current_dir = Path(__file__).parent
sys.path.insert(0, str(current_dir))

from app.telegram_bot import run_bot

if __name__ == "__main__":
    print("🤖 Starting Telegram Bot...")
    print("Make sure you have set TELEGRAM_BOT_TOKEN in your environment")
    print("Get your bot token from @BotFather on Telegram")
    print("-" * 50)
    
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN")
    if not bot_token:
        print("❌ Error: TELEGRAM_BOT_TOKEN environment variable not set!")
        print("Please set your bot token:")
        print("export TELEGRAM_BOT_TOKEN=your_bot_token_here")
        sys.exit(1)
    
    try:
        run_bot()
    except KeyboardInterrupt:
        print("\n👋 Bot stopped by user")
    except Exception as e:
        print(f"❌ Error running bot: {e}")