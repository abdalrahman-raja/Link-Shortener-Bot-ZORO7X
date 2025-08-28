const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '../url_shortener.db');
let db;

// Initialize database
function initDatabase() {
  db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err);
      return;
    }
    console.log('📊 قاعدة البيانات متصلة بنجاح');
    console.log('📊 Database connected successfully');
  });

  // Create tables
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS urls (
        id TEXT PRIMARY KEY,
        original_url TEXT NOT NULL,
        short_code TEXT UNIQUE NOT NULL,
        description TEXT,
        title TEXT,
        thumbnail TEXT,
        click_count INTEGER DEFAULT 0,
        created_at TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE INDEX IF NOT EXISTS idx_short_code ON urls(short_code);
    `);

    db.run(`
      CREATE INDEX IF NOT EXISTS idx_created_at ON urls(created_at);
    `);
  });

  return db;
}

// Get URL by short code
function getUrlByShortCode(shortCode) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT * FROM urls WHERE short_code = ?',
      [shortCode],
      (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      }
    );
  });
}

// Create new URL
function createUrl(urlData) {
  return new Promise((resolve, reject) => {
    const { id, original_url, short_code, description, title, thumbnail, click_count, created_at } = urlData;
    
    db.run(
      `INSERT INTO urls (id, original_url, short_code, description, title, thumbnail, click_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, original_url, short_code, description, title, thumbnail, click_count, created_at],
      function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...urlData });
        }
      }
    );
  });
}

// Get all URLs
function getAllUrls() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM urls ORDER BY created_at DESC',
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

// Get URL stats
function getUrlStats(shortCode) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT * FROM urls WHERE short_code = ?',
      [shortCode],
      (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      }
    );
  });
}

// Increment click count
function incrementClickCount(shortCode) {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE urls SET click_count = click_count + 1 WHERE short_code = ?',
      [shortCode],
      function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      }
    );
  });
}

// Close database connection
function closeDatabase() {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed.');
      }
    });
  }
}

module.exports = {
  initDatabase,
  getUrlByShortCode,
  createUrl,
  getAllUrls,
  getUrlStats,
  incrementClickCount,
  closeDatabase
};