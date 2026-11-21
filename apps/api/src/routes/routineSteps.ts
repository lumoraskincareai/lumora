import express from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth } from '../middleware/requireAuth'

const router = express.Router()

router.post('/:id/log', requireAuth, async (req, res) => {
  const { completed } = req.body
  const id = String(req.params.id)

  // Scoped to the signed-in user's own routines, so nobody can tick off someone else's steps.
  const result = await prisma.routineStep.updateMany({
    where: { id, routine: { userId: req.userId! } },
    data: { completedToday: Boolean(completed) },
  })
  if (result.count === 0) return res.status(404).json({ error: 'Step not found' })

  // Same response as before (the whole step), so released app builds keep working.
  res.json(await prisma.routineStep.findUnique({ where: { id } }))
})

// DELETE /routine-steps/:id — remove one step, scoped to the signed-in user's own routines.
router.delete('/:id', requireAuth, async (req, res) => {
  const result = await prisma.routineStep.deleteMany({
    where: { id: String(req.params.id), routine: { userId: req.userId! } },
  })
  if (result.count === 0) return res.status(404).json({ error: 'Step not found' })
  res.json({ success: true })
})

export default router
