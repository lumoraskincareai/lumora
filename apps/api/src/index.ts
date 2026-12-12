import dotenv from "dotenv";
dotenv.config();

import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import cors from "cors";
import authRouter from "./routes/auth";
import skinProfileRouter from "./routes/skinProfile";
import productsRouter from "./routes/products";
import reviewsRouter from "./routes/reviews";
import checkinsRouter from "./routes/checkins";
import ingredientsRouter from "./routes/ingredients";
import { startStreakReminderJob } from './jobs/streakReminder'
import { startRoutineResetJob } from './jobs/resetRoutineSteps'
import recommendationsRouter from "./routes/recommendations";
import routinesRouter from "./routes/routines";
import routineStepsRouter from "./routes/routineSteps";
import usersRouter from './routes/users'
import userProductsRouter from './routes/userProducts'
import postsRouter from './routes/posts'
import weatherRouter from './routes/weather'
import uploadsRouter from "./routes/uploads";
import bountiesRouter from "./routes/bounties";
import faceScanRouter from "./routes/faceScan";
import adminRouter from "./routes/admin";
import { warmUpDatabase } from "./lib/prisma";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Lumora backend is running" });
});

app.use("/auth", authRouter);
app.use('/skin-profile', skinProfileRouter)
app.use('/users', usersRouter)
app.use('/products', productsRouter)
app.use('/reviews', reviewsRouter)
app.use('/checkins', checkinsRouter)
app.use('/ingredients', ingredientsRouter)
app.use('/recommendations', recommendationsRouter)
app.use('/routines', routinesRouter)
app.use('/routine-steps', routineStepsRouter)
app.use('/user-products', userProductsRouter)
app.use('/posts', postsRouter)
app.use('/weather', weatherRouter)
app.use('/uploads', uploadsRouter)
app.use('/bounties', bountiesRouter)
app.use('/face-scan', faceScanRouter)
app.use('/admin', adminRouter)

// Upload errors (too large, too many files, not an image) reach here before a route runs, so
// answer them in the app's { error } shape. Everything else keeps Express's default handling.
const uploadErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    const error =
      err.code === "LIMIT_FILE_SIZE" ? "That photo is too large (8 MB max)"
      : err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE" ? "Too many photos"
      : "Could not read that upload";
    return res.status(400).json({ error });
  }
  if (err instanceof Error && err.message === "Only image files are allowed") {
    return res.status(400).json({ error: err.message });
  }
  next(err);
};
app.use(uploadErrors);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
void warmUpDatabase()
startStreakReminderJob()
startRoutineResetJob()
