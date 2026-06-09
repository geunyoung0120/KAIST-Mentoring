import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { initDb } from "./db.js";
import memosRouter from "./routes/memos.js";
import 'dsmhs-screener';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`);
  next();
});

app.use(express.static(path.join(__dirname, "../public")));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/memos", memosRouter);

initDb((err) => {
  if (err) {
    console.error("Failed to initialize DB", err);
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`Server is running on ${PORT}`));
});
