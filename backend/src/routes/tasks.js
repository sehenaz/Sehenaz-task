const express = require("express");
const { db } = require("../db");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

router.use(authMiddleware);

router.get("/", (req, res) => {
  db.all(
    "SELECT id, title, description, status, created_at, updated_at FROM tasks WHERE owner_id = ? ORDER BY created_at DESC;",
    [req.user.userId],
    (err, rows) => {
      if (err) {
        console.error("Failed to fetch tasks", err);
        return res.status(500).json({ message: "Internal server error" });
      }
      return res.json(rows);
    }
  );
});

router.post("/", (req, res) => {
  const { title, description = "", status = "pending" } = req.body || {};
  if (!title || typeof title !== "string") {
    return res.status(400).json({ message: "title is required" });
  }

  const now = new Date().toISOString();
  db.run(
    `INSERT INTO tasks (title, description, status, owner_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [title.trim(), description.trim(), status, req.user.userId, now, now],
    function (err) {
      if (err) {
        console.error("Failed to create task", err);
        return res.status(500).json({ message: "Internal server error" });
      }
      return res.status(201).json({
        id: this.lastID,
        title: title.trim(),
        description: description.trim(),
        status,
        created_at: now,
        updated_at: now
      });
    }
  );
});

router.put("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  if (Number.isNaN(taskId)) {
    return res.status(400).json({ message: "Invalid task id" });
  }
  const { title, description, status } = req.body || {};
  const updates = [];
  const values = [];

  if (typeof title === "string") {
    updates.push("title = ?");
    values.push(title.trim());
  }
  if (typeof description === "string") {
    updates.push("description = ?");
    values.push(description.trim());
  }
  if (typeof status === "string") {
    updates.push("status = ?");
    values.push(status);
  }

  if (updates.length === 0) {
    return res.status(400).json({ message: "No valid fields provided" });
  }

  values.push(new Date().toISOString());
  values.push(req.user.userId);
  values.push(taskId);

  const sql = `UPDATE tasks SET ${updates.join(
    ", "
  )}, updated_at = ? WHERE owner_id = ? AND id = ?;`;

  db.run(sql, values, function (err) {
    if (err) {
      console.error("Failed to update task", err);
      return res.status(500).json({ message: "Internal server error" });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: "Task not found" });
    }
    db.get(
      "SELECT id, title, description, status, created_at, updated_at FROM tasks WHERE id = ?;",
      [taskId],
      (getErr, task) => {
        if (getErr || !task) {
          console.error("Failed to fetch updated task", getErr);
          return res.status(500).json({ message: "Internal server error" });
        }
        return res.json(task);
      }
    );
  });
});

router.delete("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  if (Number.isNaN(taskId)) {
    return res.status(400).json({ message: "Invalid task id" });
  }

  db.run(
    "DELETE FROM tasks WHERE id = ? AND owner_id = ?;",
    [taskId, req.user.userId],
    function (err) {
      if (err) {
        console.error("Failed to delete task", err);
        return res.status(500).json({ message: "Internal server error" });
      }
      if (this.changes === 0) {
        return res.status(404).json({ message: "Task not found" });
      }
      return res.status(204).send();
    }
  );
});

module.exports = router;






