import express from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { clampLeft, parseShelfDetails, withDefaultCurrency } from "../lib/shelfInput";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const items = await prisma.userProduct.findMany({
    where: { userId: req.userId! },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(items);
});

router.post("/", requireAuth, async (req, res) => {
  const { productId, customName, customBrand, category } = req.body ?? {};

  if (!productId && !customName) {
    return res
      .status(400)
      .json({ error: "Either productId or customName is required" });
  }

  const parsed = parseShelfDetails(req.body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });
  const details = withDefaultCurrency(parsed.data);

  // A custom (not-from-catalog) product still needs a real Product row —
  // routines, reviews, etc. all reference products by id, and a shelf item
  // with no linked product would silently be invisible to those features.
  let finalProductId = productId || null;
  if (!finalProductId && customName) {
    const created = await prisma.product.create({
      data: {
        name: String(customName).trim().slice(0, 200),
        brand: String(customBrand || "Custom").trim().slice(0, 100),
        category: category || "skincare",
        ingredients: [],
        price: 0,
      },
    });
    finalProductId = created.id;
  }

  const item = await prisma.userProduct.create({
    data: {
      userId: req.userId!,
      productId: finalProductId,
      customName: customName || null,
      customBrand: customBrand || null,
      openedAt: details.openedAt ?? null,
      expiresAt: details.expiresAt ?? null,
      quantityTotal: details.quantityTotal ?? null,
      quantityLeft: details.quantityTotal ?? null, // starts full
      quantityUnit: details.quantityUnit ?? null,
      purchasePrice: details.purchasePrice ?? null,
      purchaseCurrency: details.purchaseCurrency ?? null,
      purchasedAt: details.purchasedAt ?? null,
      purchasedFrom: details.purchasedFrom ?? null,
    },
    include: { product: true },
  });
  res.status(201).json(item);
});

// PATCH /user-products/:id — change any of the details recorded about a shelf item. Only the fields
// that are sent change; sending null (or an empty string) clears one.
router.patch("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);

  const existing = await prisma.userProduct.findUnique({ where: { id } });
  if (!existing || existing.userId !== req.userId) {
    return res.status(404).json({ error: "Not found" });
  }

  const parsed = parseShelfDetails(req.body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });
  const details = withDefaultCurrency(parsed.data);

  // Keep the amount left in step with the size: a new size on an item with no amount starts it full,
  // and the amount left can never be more than the size.
  const data: Record<string, unknown> = { ...details };
  if (details.quantityTotal !== undefined || details.quantityLeft !== undefined) {
    const total = details.quantityTotal !== undefined ? details.quantityTotal : existing.quantityTotal;
    let left = details.quantityLeft !== undefined ? details.quantityLeft : existing.quantityLeft;
    if (left == null && total != null) left = total;
    data.quantityLeft = clampLeft(total, left);
  }

  const updated = await prisma.userProduct.update({
    where: { id },
    data,
    include: { product: true },
  });
  res.json(updated);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const existing = await prisma.userProduct.findUnique({ where: { id } });
  if (!existing || existing.userId !== req.userId) {
    return res.status(404).json({ error: "Not found" });
  }
  await prisma.userProduct.delete({ where: { id } });
  res.json({ success: true });
});

export default router;
