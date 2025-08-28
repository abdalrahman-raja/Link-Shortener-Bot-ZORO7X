# URL Shortener with Telegram Bot

A modern URL shortener service with Telegram bot integration that allows you to create shortened URLs with custom descriptions and thumbnails.

## Features

- 🔗 URL shortening with custom short codes
- 📝 Add custom descriptions to URLs
- 🖼️ Add thumbnail images to URLs
- 🤖 Telegram bot integration for easy URL management
- 📊 Click tracking and statistics
- 🎨 Beautiful preview pages with Arabic support
- 🚀 Ready for deployment on Render.com

## Telegram Bot Workflow

1. Send a URL to the bot
2. Bot asks for a description
3. Bot asks for a thumbnail image URL
4. Bot creates the shortened URL automatically
5. Bot sends back the final shortened URL with preview link

## API Endpoints

- `POST /api/v1/shorten` - Create a shortened URL
- `GET /{short_code}` - Redirect to original URL
- `GET /{short_code}/preview` - Preview page with description and thumbnail
- `GET /{short_code}/stats` - Get URL statistics

## Setup

### Local Development

1. Clone the repository
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` file with your configuration:
   - `TELEGRAM_BOT_TOKEN`: Get from @BotFather on Telegram
   - `DATABASE_URL`: SQLite for local, PostgreSQL for production
   - `API_BASE_URL`: Your app URL

5. Run the application:
   ```bash
   uvicorn app.main:app --reload
   ```

### Deployment on Render.com

1. Fork this repository
2. Connect your GitHub account to Render
3. Create a new Web Service
4. Connect your forked repository
5. Use the following settings:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Environment Variables**:
     - `TELEGRAM_BOT_TOKEN`: Your bot token from @BotFather
     - `DATABASE_URL`: PostgreSQL connection string (Render provides this)
     - `API_BASE_URL`: Your Render app URL (e.g., https://your-app.onrender.com)

6. Deploy the service
7. Set up your Telegram bot with the deployed URL

### Creating a Telegram Bot

1. Message @BotFather on Telegram
2. Send `/newbot`
3. Choose a name and username for your bot
4. Copy the bot token
5. Add the token to your environment variables

## Usage Examples

### API Usage

```python
import httpx

# Create shortened URL
async with httpx.AsyncClient() as client:
    response = await client.post("https://your-app.onrender.com/api/v1/shorten", json={
        "original_url": "https://example.com",
        "description": "مثال على موقع ويب",
        "thumbnail_url": "https://example.com/image.jpg"
    })
    data = response.json()
    print(f"Short URL: {data['short_url']}")
```

### Telegram Bot Usage

1. Start a chat with your bot
2. Send `/start` to see instructions
3. Send any URL to begin the shortening process
4. Follow the bot's prompts for description and thumbnail
5. Receive your shortened URL with preview link

## Database Schema

The application uses a simple database schema with one main table:

```sql
CREATE TABLE shortened_urls (
    id INTEGER PRIMARY KEY,
    short_code VARCHAR(10) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    description TEXT,
    thumbnail_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    click_count INTEGER DEFAULT 0
);
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the MIT License.