import cron from "node-cron";
import { prisma } from "../lib/prisma";

// Same timezone rule as the streak reminder: set TZ on the host so "midnight" is the users' midnight.
const TIMEZONE = process.env.TZ || "Asia/Kolkata";

/** Clears every routine tick at midnight, so each day starts with all steps unchecked. */
export function startRoutineResetJob() {
  cron.schedule(
    "0 0 * * *",
    async () => {
      try {
        const { count } = await prisma.routineStep.updateMany({
          where: { completedToday: true },
          data: { completedToday: false },
        });
        console.log(`[routines] reset ${count} completed steps`);
      } catch (err) {
        console.error("[routines] daily reset failed:", err);
      }
    },
    { timezone: TIMEZONE },
  );
}
