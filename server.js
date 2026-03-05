const express = require("express");
const shortid = require("shortid");

const app = express();
const PORT = 3000;

app.use(express.json());

let urls = {};

// Homepage UI
app.get("/", (req, res) => {
  res.send(`
    <h2>🔗 URL Shortener</h2>
    <input id="url" placeholder="Enter long URL (https://example.com)" size="40"/>
    <button onclick="shorten()">Shorten</button>
    <p id="result"></p>

    <script>
      async function shorten() {
        const longUrl = document.getElementById('url').value;

        if(!longUrl){
          alert("Please enter a URL");
          return;
        }

        const response = await fetch('/shorten', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ longUrl })
        });

        const data = await response.json();

        document.getElementById('result').innerHTML =
          '<b>Short URL:</b> <a href="' + data.shortUrl + '" target="_blank">' + data.shortUrl + '</a>';
      }
    </script>
  `);
});

// API to shorten URL
app.post("/shorten", (req, res) => {
  const { longUrl } = req.body;

  if (!longUrl) {
    return res.status(400).json({ error: "URL is required" });
  }

  const shortCode = shortid.generate();

  urls[shortCode] = longUrl;

  res.json({
    shortUrl: `http://localhost:${PORT}/${shortCode}`
  });
});

// Redirect short URL
app.get("/:code", (req, res) => {
  const shortCode = req.params.code;

  if (urls[shortCode]) {
    res.redirect(urls[shortCode]);
  } else {
    res.status(404).send("❌ URL not found");
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} 🚀`);
});