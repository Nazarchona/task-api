import express, { NextFunction, Request, Response } from "express";
import { tasksRouter } from "./tasks";
import { authRouter } from "./auth";
import { requireAuth } from "./auth-middleware";


const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware: разбирает JSON из тела запроса в req.body
app.use(express.json());

// Middleware: простой логгер запросов
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter); 
app.use("/tasks", requireAuth, tasksRouter);

// 404 для несуществующих маршрутов
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Общий обработчик ошибок (должен быть последним и иметь 4 аргумента)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
