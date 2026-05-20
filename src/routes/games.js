// src/routes/games.js
import express from 'express'
import prisma from '../models/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// ─── 국가별 게임 문제 가져오기 ─────────────────────────────────
// GET /api/games/:countryId
router.get('/:countryId', authMiddleware, async (req, res, next) => {
  try {
    const { type } = req.query  // 특정 타입만 필터링 가능

    const games = await prisma.miniGame.findMany({
      where: {
        countryId: req.params.countryId,
        ...(type && { gameType: type })
      }
    })

    if (!games.length) {
      return res.status(404).json({ error: '이 국가의 게임 문제가 없습니다.' })
    }

    // 문제를 랜덤으로 1개 선택해서 반환 (정답은 숨김)
    const selected = games[Math.floor(Math.random() * games.length)]
    const { questionData, ...gameWithoutAnswer } = selected

    // 정답 제외하고 문제만 보내기
    const safeData = { ...questionData }
    delete safeData.answer  // 정답 필드 삭제

    res.json({ ...gameWithoutAnswer, questionData: safeData })
  } catch (err) { next(err) }
})

// ─── 정답 제출 ─────────────────────────────────────────────────
// POST /api/games/:gameId/submit
router.post('/:gameId/submit', authMiddleware, async (req, res, next) => {
  try {
    const { answer } = req.body
    const game = await prisma.miniGame.findUnique({
      where: { id: req.params.gameId }
    })
    if (!game) return res.status(404).json({ error: '게임을 찾을 수 없습니다.' })

    const isCorrect = game.questionData.answer === answer
    const score = isCorrect ? (100 - (game.difficulty - 1) * 10) : 0

    res.json({
      isCorrect,
      score,
      correctAnswer: isCorrect ? null : game.questionData.answer,
      message: isCorrect ? '정답입니다! 🎉' : '틀렸습니다. 다시 도전해보세요!'
    })
  } catch (err) { next(err) }
})

export default router
