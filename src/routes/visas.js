// src/routes/visas.js
import express from 'express'
import prisma from '../models/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// ─── 내 사증 전체 조회 (여권 사증 페이지) ─────────────────────
// GET /api/visas
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const visas = await prisma.visa.findMany({
      where: { visited: { userId: req.userId } },
      include: {
        visited: {
          include: {
            country: {
              select: { nameKo: true, nameEn: true, flagEmoji: true }
            }
          }
        }
      },
      orderBy: { stampedAt: 'asc' }
    })
    res.json(visas)
  } catch (err) { next(err) }
})

export default router
