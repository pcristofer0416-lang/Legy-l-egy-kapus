const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    game: "Legyél egy kapus"
  });
});

// Közös limitált kesztyűkészlet lekérdezése
app.get("/api/limited-glove-stock", async (req, res) => {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !secretKey) {
      return res.status(500).json({
        error: "Hiányzó Supabase környezeti változó."
      });
    }

    const key = secretKey.trim();

    const response = await fetch(
      `${supabaseUrl.trim()}/rest/v1/limited_glove_stock?select=total,sold&id=eq.1`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error(
        "Supabase válaszhiba:",
        response.status,
        errorText
      );

      return res.status(500).json({
        error: "Nem sikerült lekérdezni a készletet."
      });
    }

    const data = await response.json();

    if (!data.length) {
      return res.status(404).json({
        error: "A kesztyűkészlet nem található."
      });
    }

    res.json({
      total: data[0].total,
      sold: data[0].sold,
      remaining: data[0].total - data[0].sold
    });

  } catch (error) {
    console.error("Supabase hiba:", error.message);

    res.status(500).json({
      error: "Szerverhiba történt."
    });
  }
});

app.get("/", (req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "index.html")
  );
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Legyél egy kapus elindult: " + PORT);
});
