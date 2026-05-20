// src/routes/visits.js
import express from 'express'
import prisma from '../models/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// ─── 내 방문 국가 목록 ─────────────────────────────────────────
// GET /api/visits
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const visits = await prisma.visitedCountry.findMany({
      where: { userId: req.userId },
      include: {
        country: {
          select: { nameKo: true, flagEmoji: true, latitude: true, longitude: true }
        },
        visa: true
      },
      orderBy: { visitedAt: 'desc' }
    })
    res.json(visits)
  } catch (err) { next(err) }
})

// ─── 입국심사 결과 저장 ────────────────────────────────────────
// POST /api/visits
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { countryId, passed, score, wrongAnswerCount } = req.body

    if (!countryId) return res.status(400).json({ error: 'countryId가 필요합니다.' })

    // 이미 방문한 경우 업데이트, 아니면 새로 생성
    const visit = await prisma.visitedCountry.upsert({
      where: { userId_countryId: { userId: req.userId, countryId } },
      update: {
        passedImmigration: passed,
        score: score ?? 0,
        wrongAnswerCount: wrongAnswerCount ?? 0,
        visitedAt: new Date()
      },
      create: {
        userId: req.userId,
        countryId,
        passedImmigration: passed,
        score: score ?? 0,
        wrongAnswerCount: wrongAnswerCount ?? 0
      },
      include: { country: true }
    })

    // 통과 시 사증(VISA) 자동 발급
    if (passed) {
      const existingVisa = await prisma.visa.findUnique({
        where: { visitedId: visit.id }
      })
      if (!existingVisa) {
        await prisma.visa.create({ data: { visitedId: visit.id } })
      }
    }

    res.status(201).json(visit)
  } catch (err) { next(err) }
})

export default router
