// src/routes/passports.js
import express from 'express'
import prisma from '../models/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// GET /api/passports/me
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const passport = await prisma.passport.findUnique({
      where: { userId: req.userId },
      include: { user: true }
    })
    if (!passport) return res.status(404).json({ error: '여권이 없습니다.' })
    res.json(passport)
  } catch (err) { next(err) }
})

// PATCH /api/passports/me
router.patch('/me', authMiddleware, async (req, res, next) => {
  try {
    const { birthDate } = req.body
    const passport = await prisma.passport.update({
      where: { userId: req.userId },
      data: { ...(birthDate && { birthDate: new Date(birthDate) }) }
    })
    res.json(passport)
  } catch (err) { next(err) }
})

export default router
