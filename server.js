require("dotenv").config();
const express = require("express");
const path = require("path");
const chatHandler = require("./api/chat");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.post("/api/chat", chatHandler);
app.use(express.static(path.join(__dirname)));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`AI Oken запущен: http://localhost:${port}`);
});
