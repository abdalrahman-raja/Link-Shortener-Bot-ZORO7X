const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getUrlByShortCode, createUrl, getAllUrls, getUrlStats } = require('../database/db');
const { getUrlMetadata } = require('../utils/metadata');
const { generateShortCode } = require('../utils/shortener');

const router = express.Router();

// Get all URLs
router.get('/urls', async (req, res) => {
  try {
    const urls = await getAllUrls();
    res.json({
      success: true,
      data: urls,
      count: urls.length
    });
  } catch (error) {
    console.error('Error fetching URLs:', error);
    res.status(500).json({
      success: false,
      error: 'فشل في جلب الروابط',
      error_en: 'Failed to fetch URLs'
    });
  }
});

// Create short URL
router.post('/shorten', async (req, res) => {
  try {
    const { url, description, custom_code } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'الرابط مطلوب',
        error_en: 'URL is required'
      });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return res.status(400).json({
        success: false,
        error: 'الرابط غير صالح',
        error_en: 'Invalid URL format'
      });
    }

    // Check if custom code already exists
    if (custom_code) {
      const existing = await getUrlByShortCode(custom_code);
      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'الكود المخصص مستخدم بالفعل',
          error_en: 'Custom code already exists'
        });
      }
    }

    // Get metadata
    const metadata = await getUrlMetadata(url);
    
    // Generate short code
    const shortCode = custom_code || generateShortCode();
    
    // Create URL record
    const urlData = {
      id: uuidv4(),
      original_url: url,
      short_code: shortCode,
      description: description || metadata.title || 'رابط مقصر',
      title: metadata.title,
      thumbnail: metadata.image,
      click_count: 0,
      created_at: new Date().toISOString()
    };

    await createUrl(urlData);

    const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
    const shortUrl = `${baseUrl}/${shortCode}`;

    res.status(201).json({
      success: true,
      data: {
        id: urlData.id,
        original_url: url,
        short_url: shortUrl,
        short_code: shortCode,
        description: urlData.description,
        title: metadata.title,
        thumbnail: metadata.image,
        click_count: 0,
        created_at: urlData.created_at
      }
    });

  } catch (error) {
    console.error('Error creating short URL:', error);
    res.status(500).json({
      success: false,
      error: 'فشل في إنشاء الرابط المقصر',
      error_en: 'Failed to create short URL'
    });
  }
});

// Get URL stats
router.get('/stats/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const stats = await getUrlStats(shortCode);

    if (!stats) {
      return res.status(404).json({
        success: false,
        error: 'الرابط غير موجود',
        error_en: 'URL not found'
      });
    }

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching URL stats:', error);
    res.status(500).json({
      success: false,
      error: 'فشل في جلب إحصائيات الرابط',
      error_en: 'Failed to fetch URL stats'
    });
  }
});

// Redirect short URL
router.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const urlData = await getUrlByShortCode(shortCode);

    if (!urlData) {
      return res.status(404).json({
        success: false,
        error: 'الرابط غير موجود',
        error_en: 'URL not found'
      });
    }

    // Increment click count
    await incrementClickCount(shortCode);

    // Redirect to original URL
    res.redirect(301, urlData.original_url);
  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).json({
      success: false,
      error: 'فشل في إعادة التوجيه',
      error_en: 'Failed to redirect'
    });
  }
});

module.exports = router;