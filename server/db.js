import sqlite3 from "sqlite3";

const db = new sqlite3.Database("./server/data/data.db");

export function initDb(callback) {
  db.run(
    `CREATE TABLE IF NOT EXISTS memos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      pinned INTEGER DEFAULT 0,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    callback
  );
}

export function createMemo(title, content, callback) {
  db.run(
    "INSERT INTO memos (title, content) VALUES (?, ?)",
    [title, content],
    function (err) {
      callback(err, this?.lastID);
    }
  );
}

export function getMemos(callback) {
  db.all("SELECT * FROM memos ORDER BY id DESC", callback);
}

export function getMemoById(id, callback) {
  db.get("SELECT * FROM memos WHERE id = ?", [id], callback);
}

export function deleteMemoById(id, callback) {
  db.run("DELETE FROM memos WHERE id = ?", [id], function (err) {
    callback(err, this?.changes ?? 0);
  });
}

export function updateMemoById(id, { title, content, pinned, image_url }, callback) {
  db.run(
    `UPDATE memos
     SET title = ?,
         content = ?,
         pinned = ?,
         image_url = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [title, content, pinned ? 1 : 0, image_url ?? null, id],
    function (err) {
      callback(err, this?.changes ?? 0);
    }
  );
}

export function getMemosWithOptions(options, callback) {
  const limit = options?.limit ?? 3;
  const sort = options?.sort === "ASC" ? "ASC" : "DESC";
  db.all(
    `SELECT * FROM memos ORDER BY id ${sort} LIMIT ?`,
    [limit],
    callback
  );
}

export function searchMemos(keyword, callback) {
  const like = `%${keyword}%`;
  db.all(
    "SELECT * FROM memos WHERE title LIKE ? OR content LIKE ? ORDER BY id DESC",
    [like, like],
    callback
  );
}

export default db;
