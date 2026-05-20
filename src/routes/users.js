// src/routes/users.js
import express from 'express'
import jwt from 'jsonwebtoken'
import prisma from '../models/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// ─── 회원가입 (프로필 생성) ────────────────────────────────────
// POST /api/users/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, grade, classNum, gender, avatarConfig } = req.body

    if (!name || !grade || !classNum || !gender) {
      return res.status(400).json({ error: '이름, 학년, 반, 성별은 필수입니다.' })
    }

    const user = await prisma.user.create({
      data: { name, grade, classNum, gender, avatarConfig }
    })

    // 여권 자동 생성
    const passport = await prisma.passport.create({
      data: { userId: user.id }
    })

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    })

    res.status(201).json({ user, passport, token })
  } catch (err) {
    next(err)
  }
})

// ─── 내 프로필 조회 ────────────────────────────────────────────
// GET /api/users/me
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        passport: true,
        visitedCountries: {
          include: { country: true, visa: true }
        }
      }
    })
    if (!user) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// ─── 프로필 수정 (아바타 변경 등) ──────────────────────────────
// PATCH /api/users/me
router.patch('/me', authMiddleware, async (req, res, next) => {
  try {
    const { name, avatarConfig } = req.body
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { ...(name && { name }), ...(avatarConfig && { avatarConfig }) }
    })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// ─── 학습 진행 현황 요약 ───────────────────────────────────────
// GET /api/users/me/progress
router.get('/me/progress', authMiddleware, async (req, res, next) => {
  try {
    const [visitedCount, completedWorksheets, visaCount] = await Promise.all([
      prisma.visitedCountry.count({
        where: { userId: req.userId, passedImmigration: true }
      }),
      prisma.worksheet.count({
        where: { userId: req.userId, isComplete: true }
      }),
      prisma.visa.count({
        where: { visited: { userId: req.userId } }
      })
    ])

    res.json({
      visitedCountries: visitedCount,
      completedWorksheets,
      visas: visaCount,
    })
  } catch (err) {
    next(err)
  }
})

export default router
