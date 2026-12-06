import { Request, Router } from "express";
import { z } from "zod";
import { pool } from "./db";

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  done: z.boolean().optional(),
});

const COLUMNS = `id, title, done, created_at AS "createdAt"`;

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

// id пользователя, который положил в запрос requireAuth
function getUserId(req: Request): number {
  return (req as any).userId;
}

export const tasksRouter = Router();

// GET /tasks: только задачи текущего пользователя
tasksRouter.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM tasks WHERE user_id = $1 ORDER BY id`,
      [getUserId(req)]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /tasks/:id
tasksRouter.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM tasks WHERE id = $1 AND user_id = $2`,
      [id, getUserId(req)]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /tasks
tasksRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const result = await pool.query(
      `INSERT INTO tasks (title, user_id) VALUES ($1, $2) RETURNING ${COLUMNS}`,
      [parsed.data.title, getUserId(req)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /tasks/:id
tasksRouter.patch("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const result = await pool.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           done  = COALESCE($2, done)
       WHERE id = $3 AND user_id = $4
       RETURNING ${COLUMNS}`,
      [parsed.data.title ?? null, parsed.data.done ?? null, id, getUserId(req)]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /tasks/:id
tasksRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2",
      [id, getUserId(req)]
    );
    if (!result.rowCount) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});