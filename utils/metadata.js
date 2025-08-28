const axios = require('axios');
const cheerio = require('cheerio');

// Get URL metadata (title, description, image)
async function getUrlMetadata(url) {
  try {
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    
    // Extract metadata
    const title = $('title').text().trim() || 
                  $('meta[property="og:title"]').attr('content') || 
                  $('meta[name="twitter:title"]').attr('content') || 
                  'رابط مقصر';

    const description = $('meta[name="description"]').attr('content') || 
                       $('meta[property="og:description"]').attr('content') || 
                       $('meta[name="twitter:description"]').attr('content') || 
                       '';

    const image = $('meta[property="og:image"]').attr('content') || 
                  $('meta[name="twitter:image"]').attr('content') || 
                  $('link[rel="icon"]').attr('href') || 
                  null;

    return {
      title: title.substring(0, 200), // Limit title length
      description: description.substring(0, 500), // Limit description length
      image: image
    };

  } catch (error) {
    console.log(`Failed to fetch metadata for ${url}:`, error.message);
    return {
      title: 'رابط مقصر',
      description: '',
      image: null
    };
  }
}

module.exports = {
  getUrlMetadata
};