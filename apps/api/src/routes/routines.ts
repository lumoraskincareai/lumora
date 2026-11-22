import express from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { awardBounty } from "../lib/bounties";
import {
  ROUTINE_LIMIT_MESSAGE,
  canCreateRoutine,
  nextStepOrder,
  parseRoutineInput,
  routineLimitFor,
  stepAddError,
} from "../lib/routinePlan";

const router = express.Router();

router.get("/me", requireAuth, async (req, res) => {
  const routines = await prisma.routine.findMany({
    where: { userId: req.userId! },
    include: {
      steps: {
        include: { product: { select: { id: true, name: true, category: true } } },
        orderBy: { stepOrder: "asc" },
      },
    },
  });

  const formatted = routines.map((r) => ({
    id: r.id,
    name: r.name,
    timeOfDay: r.timeOfDay,
    kind: r.kind,
    steps: r.steps.map((s) => ({
      id: s.id,
      productId: s.productId,
      productName: s.product.name,
      productCategory: s.product.category,
      stepOrder: s.stepOrder,
      completed: s.completedToday,
    })),
  }));

  res.json(formatted);
});

// GET /routines/limits — how many routines this account has and may have. `limit` is null for Premium.
router.get("/limits", requireAuth, async (req, res) => {
  const [user, count] = await Promise.all([
    prisma.user.findUnique({ where: { id: req.userId! }, select: { isPremium: true } }),
    prisma.routine.count({ where: { userId: req.userId! } }),
  ]);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ isPremium: user.isPremium, limit: routineLimitFor(user.isPremium), count });
});

router.post("/", requireAuth, async (req, res) => {
  const parsed = parseRoutineInput(req.body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });
  const { name, timeOfDay, kind, productIds } = parsed.data;
  const userId = req.userId!;

  const found = await prisma.product.count({ where: { id: { in: productIds } } });
  if (found !== productIds.length) {
    return res.status(400).json({ error: "One of those products no longer exists" });
  }

  // The limit check and the create run in one transaction under a per-user lock, so several
  // requests sent at once cannot all pass the count and push a free account past its limit.
  const result = await prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`;

      const user = await tx.user.findUnique({ where: { id: userId }, select: { isPremium: true } });
      if (!user) return { kind: "no-user" } as const;

      const count = await tx.routine.count({ where: { userId } });
      if (!canCreateRoutine(user.isPremium, count)) {
        return { kind: "limit", limit: routineLimitFor(user.isPremium) } as const;
      }

      const routine = await tx.routine.create({
        data: {
          userId,
          name,
          timeOfDay,
          kind,
          steps: {
            create: productIds.map((productId, index) => ({ productId, stepOrder: index })),
          },
        },
        include: { steps: { include: { product: true } } },
      });
      return { kind: "ok", routine } as const;
    },
    { timeout: 15_000 },
  );

  if (result.kind === "no-user") return res.status(404).json({ error: "User not found" });

  // 403, not 401: the app treats 401 as "session expired" and logs the person out.
  // `code` lets the app send the person to the Premium screen instead of just showing the text.
  if (result.kind === "limit") {
    return res.status(403).json({
      error: ROUTINE_LIMIT_MESSAGE,
      code: "ROUTINE_LIMIT",
      limit: result.limit,
    });
  }

  await awardBounty(userId, "first_routine");

  res.status(201).json(result.routine);
});

// POST /routines/:id/steps — add one product to the end of an existing routine.
router.post("/:id/steps", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const productId = typeof req.body?.productId === "string" ? req.body.productId : "";
  if (!productId) return res.status(400).json({ error: "productId is required" });

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) return res.status(400).json({ error: "That product no longer exists" });

  const result = await prisma.$transaction(async (tx) => {
    // Scoped to the signed-in user's own routines.
    const routine = await tx.routine.findFirst({
      where: { id, userId: req.userId! },
      select: { id: true, steps: { select: { productId: true, stepOrder: true } } },
    });
    if (!routine) return { kind: "missing" } as const;

    const problem = stepAddError(routine.steps, productId);
    if (problem) return { kind: "rejected", problem } as const;

    const step = await tx.routineStep.create({
      data: { routineId: id, productId, stepOrder: nextStepOrder(routine.steps) },
    });
    return { kind: "ok", step } as const;
  });

  if (result.kind === "missing") return res.status(404).json({ error: "Routine not found" });
  if (result.kind === "rejected") return res.status(400).json({ error: result.problem });
  res.status(201).json(result.step);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);

  const routine = await prisma.routine.findUnique({ where: { id } });
  if (!routine || routine.userId !== req.userId) {
    return res.status(404).json({ error: "Routine not found" });
  }

  // Delete steps first (foreign key constraint), then the routine itself
  await prisma.routineStep.deleteMany({ where: { routineId: id } });
  await prisma.routine.delete({ where: { id } });

  res.json({ success: true });
});

export default router;
