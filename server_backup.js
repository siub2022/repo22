require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const app = express();
const PORT = process.env.PORT || 8080;

// Database setup (using your Render PostgreSQL)
const pool = new Pool({
  connectionString: process.env.DB_URL,
  ssl: { rejectUnauthorized: false }
});

// HTML template (matches your Java app's output)
const htmlTemplate = (songs, searchQuery = '') => `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>音乐数据库</title>
  <style>
    body { font-family: 'Microsoft YaHei', sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
    .song { background: #fff; padding: 15px; margin-bottom: 10px; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h1 { color: #e74c3c; }
    .youtube { color: #ff0000; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <h1>🎵 我的音乐库</h1>
  <form action="/">
    <input type="text" name="singer" placeholder="搜索歌手..." value="${searchQuery}">
    <button type="submit">搜索</button>
    <a href="/">显示全部</a>
  </form>
  ${songs.map(song => `
    <div class="song">
      <b>${song.singer}</b><br>${song.title}<br>
      <a class="youtube" href="${song.youtubelink}" target="_blank">▶ YouTube观看</a>
    </div>
  `).join('')}
</body>
</html>`;

// Routes
app.get('/', async (req, res) => {
  try {
    const { singer } = req.query;
    let query = 'SELECT singer, title, youtubelink FROM songs';
    let params = [];
    
    if (singer) {
      query += ' WHERE singer ILIKE $1';
      params.push(`%${singer}%`);
    }
    query += ' ORDER BY singer, title';

    const { rows } = await pool.query(query, params);
    res.send(htmlTemplate(rows, singer || ''));
  } catch (err) {
    res.status(500).send(htmlTemplate([], '', `服务器错误: ${err.message}`));
  }
});

app.listen(PORT, () => {
  console.log(`[系统] 服务已启动: http://localhost:${PORT}`);
});