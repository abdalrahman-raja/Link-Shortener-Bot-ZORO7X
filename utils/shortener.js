const crypto = require('crypto');

// Generate random short code
function generateShortCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(0, chars.length);
    result += chars[randomIndex];
  }
  
  return result;
}

// Generate short code from URL (deterministic)
function generateFromUrl(url, length = 6) {
  const hash = crypto.createHash('md5').update(url).digest('hex');
  return hash.substring(0, length);
}

module.exports = {
  generateShortCode,
  generateFromUrl
};