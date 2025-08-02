const { Pool } = require('pg');
const express = require('express');
const fs = require('fs');
const app = express();
require('dotenv').config();

// Database configuration
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: 5432,
  ssl: {
    rejectUnauthorized: true,
    ca: fs.readFileSync(process.env.SSL_CA).toString(),
  }
});

// Middleware
app.use(express.json());

// JSON API Endpoint
app.get('/songs', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT singer, title, youtubelink 
      FROM public.songs 
      ORDER BY singer ASC, title ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HTML UI Endpoint
app.get('/library', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT singer, title, youtubelink 
      FROM public.songs 
      ORDER BY singer ASC, title ASC
    `);

    let html = `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Music Library</title>
      <style>
        body {
          font-family: 'Segoe UI', system-ui, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
          background: #f8f9fa;
        }
        h1 {
          color: #dc3545;
          text-align: center;
          margin-bottom: 30px;
        }
        .song {
          background: white;
          padding: 15px;
          margin-bottom: 15px;
          border-radius: 8px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
          transition: transform 0.2s;
        }
        .song:hover {
          transform: translateY(-3px);
        }
        .title {
          font-weight: 600;
          color: #212529;
          margin-bottom: 5px;
        }
        .singer {
          color: #6c757d;
          font-style: italic;
        }
        .youtube {
          display: inline-block;
          margin-top: 10px;
          color: #dc3545;
          text-decoration: none;
          font-weight: bold;
        }
        .youtube::before {
          content: "▶ ";
        }
        .search {
          margin-bottom: 20px;
          text-align: center;
        }
        input, button {
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #ced4da;
        }
        button {
          background: #dc3545;
          color: white;
          border: none;
          cursor: pointer;
        }
      </style>
    </head>
    <body>
      <h1>🎵 Music Library</h1>
      <form class="search" action="/library" method="get">
        <input type="text" name="search" placeholder="Search songs or artists...">
        <button type="submit">Search</button>
        <a href="/library" style="margin-left:10px">Show All</a>
      </form>`;

    result.rows.forEach(song => {
      html += `
      <div class="song">
        <div class="title">${song.title}</div>
        <div class="singer">${song.singer}</div>
        <a href="${song.youtubelink}" target="_blank" class="youtube">Watch on YouTube</a>
      </div>`;
    });

    html += `</body></html>`;
    res.send(html);

  } catch (err) {
    res.status(500).send(`<h1>Error</h1><p>${err.message}</p>`);
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`- JSON API: http://localhost:${PORT}/songs`);
  console.log(`- Web UI: http://localhost:${PORT}/library`);
});