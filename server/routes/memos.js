import express from "express";
import {
  getMemos,
  getMemoById,
  createMemo,
  deleteMemoById,
  getMemosWithOptions,
  updateMemoById,
  searchMemos,
} from "../db.js";

const router = express.Router();

const sendSuccess = (res, data, status = 200) => {
  res.status(status).json({ success: true, data });
};
const sendError = (res, message, status = 400) => {
  res.status(status).json({ success: false, message });
};

router.get("/", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (q) {
    return searchMemos(q, (err, rows) => {
      if (err) return sendError(res, "db error", 500);
      return sendSuccess(res, rows);
    });
  }

  const hasOptionQuery =
    req.query.limit !== undefined || req.query.sort !== undefined;
  if (hasOptionQuery) {
    const limit = Math.min(Math.max(Number(req.query.limit) || 3, 1), 100);
    const sort = req.query.sort === "asc" ? "ASC" : "DESC";
    return getMemosWithOptions({ limit, sort }, (err, rows) => {
      if (err) return sendError(res, "db error", 500);
      return sendSuccess(res, rows);
    });
  }

  getMemos((err, rows) => {
    if (err) return sendError(res, "db error", 500);
    return sendSuccess(res, rows);
  });
});

router.post("/", (req, res) => {
  const title = req.body?.title?.trim();
  const content = typeof req.body?.content === "string" ? req.body.content : "";

  if (!title) {
    return sendError(res, "title is required", 400);
  }

  createMemo(title, content, (err, id) => {
    if (err) return sendError(res, "db error", 500);
    return sendSuccess(res, { id }, 201);
  });
});

router.get("/:index", (req, res) => {
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || index <= 0) {
    return sendError(res, "invalid index", 400);
  }

  getMemoById(index, (err, row) => {
    if (err) return sendError(res, "db error", 500);
    if (!row) return sendError(res, "memo not found", 404);
    return sendSuccess(res, row);
  });
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return sendError(res, "invalid id", 400);
  }

  const body = req.body || {};
  const { title, content = "", pinned = false, image_url = null } = body;

  if (!title || !String(title).trim()) {
    return sendError(res, "title is required", 400);
  }

  updateMemoById(
    id,
    { title: String(title).trim(), content, pinned: Boolean(pinned), image_url },
    (err, changes) => {
      if (err) return sendError(res, "db error", 500);
      if (changes === 0) return sendError(res, "memo not found", 404);
      return sendSuccess(res, { id, updated: changes });
    }
  );
});

router.patch("/:id/pin", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return sendError(res, "invalid id", 400);
  }

  getMemoById(id, (err, row) => {
    if (err) return sendError(res, "db error", 500);
    if (!row) return sendError(res, "memo not found", 404);

    const nextPinned = !row.pinned;
    updateMemoById(
      id,
      {
        title: row.title,
        content: row.content ?? "",
        pinned: nextPinned,
        image_url: row.image_url ?? null,
      },
      (err2, changes) => {
        if (err2) return sendError(res, "db error", 500);
        if (changes === 0) return sendError(res, "memo not found", 404);
        return sendSuccess(res, { id, pinned: nextPinned });
      }
    );
  });
});

router.delete("/:index", (req, res) => {
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || index <= 0) {
    return sendError(res, "invalid index", 400);
  }

  deleteMemoById(index, (err, changes) => {
    if (err) return sendError(res, "db error", 500);
    if (changes === 0) return sendError(res, "memo not found", 404);
    return sendSuccess(res, { deleted: changes });
  });
});

export default router;
