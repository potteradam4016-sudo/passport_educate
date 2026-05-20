// src/routes/countries.js
import express from 'express'
import prisma from '../models/db.js'

const router = express.Router()

// ─── 여행 가능한 10개 국가 목록 ────────────────────────────────
// GET /api/countries/playable
router.get('/playable', async (req, res, next) => {
  try {
    const countries = await prisma.country.findMany({
      where: { isPlayable: true },
      include: { continent: { select: { nameKo: true, colorHex: true } } }
    })
    res.json(countries)
  } catch (err) { next(err) }
})

// ─── 전체 국가 목록 (세계지도용) ──────────────────────────────
// GET /api/countries
router.get('/', async (req, res, next) => {
  try {
    const { continentId } = req.query
    const countries = await prisma.country.findMany({
      where: continentId ? { continentId } : undefined,
      select: {
        id: true, nameKo: true, nameEn: true,
        flagEmoji: true, capital: true, isPlayable: true,
        latitude: true, longitude: true, continentId: true
      }
    })
    res.json(countries)
  } catch (err) { next(err) }
})

// ─── 국가 상세 정보 ────────────────────────────────────────────
// GET /api/countries/:id
router.get('/:id', async (req, res, next) => {
  try {
    const country = await prisma.country.findUnique({
      where: { id: req.params.id },
      include: {
        continent: true,
        miniGames: { select: { id: true, gameType: true, difficulty: true } }
      }
    })
    if (!country) return res.status(404).json({ error: '국가를 찾을 수 없습니다.' })
    res.json(country)
  } catch (err) { next(err) }
})

export default router
