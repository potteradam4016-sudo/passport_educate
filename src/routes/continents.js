// src/routes/continents.js
import express from 'express'
import prisma from '../models/db.js'

const router = express.Router()

// ─── 전체 대륙 목록 ────────────────────────────────────────────
// GET /api/continents
router.get('/', async (req, res, next) => {
  try {
    const continents = await prisma.continent.findMany({
      include: { _count: { select: { countries: true } } }
    })
    res.json(continents)
  } catch (err) { next(err) }
})

// ─── 대륙 상세 + 포함된 국가 목록 ─────────────────────────────
// GET /api/continents/:id
router.get('/:id', async (req, res, next) => {
  try {
    const continent = await prisma.continent.findUnique({
      where: { id: req.params.id },
      include: {
        countries: {
          select: {
            id: true, nameKo: true, nameEn: true,
            flagEmoji: true, capital: true, isPlayable: true,
            latitude: true, longitude: true
          }
        }
      }
    })
    if (!continent) return res.status(404).json({ error: '대륙을 찾을 수 없습니다.' })
    res.json(continent)
  } catch (err) { next(err) }
})

export default router
