// src/routes/worksheets.js
import express from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import prisma from '../models/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ─── 파일 업로드 설정 ──────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/worksheets')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${req.userId}-${Date.now()}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (allowed.includes(file.mimetype)) cb(null, true)
    else cb(new Error('JPG, PNG, WEBP 이미지만 업로드 가능합니다.'))
  }
})

// ─── 내 학습지 전체 목록 ───────────────────────────────────────
// GET /api/worksheets
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const worksheets = await prisma.worksheet.findMany({
      where: { userId: req.userId },
      include: {
        country: { select: { nameKo: true, flagEmoji: true } },
        images: true
      }
    })
    res.json(worksheets)
  } catch (err) { next(err) }
})

// ─── 특정 국가 학습지 조회 ─────────────────────────────────────
// GET /api/worksheets/:countryId
router.get('/:countryId', authMiddleware, async (req, res, next) => {
  try {
    const worksheet = await prisma.worksheet.findUnique({
      where: {
        userId_countryId: { userId: req.userId, countryId: req.params.countryId }
      },
      include: { images: true, country: true }
    })
    if (!worksheet) return res.status(404).json({ error: '학습지가 없습니다.' })
    res.json(worksheet)
  } catch (err) { next(err) }
})

// ─── 학습지 저장/수정 ──────────────────────────────────────────
// PUT /api/worksheets/:countryId
router.put('/:countryId', authMiddleware, async (req, res, next) => {
  try {
    const { mapNote, overviewNote, cultureNote, isComplete } = req.body

    const worksheet = await prisma.worksheet.upsert({
      where: {
        userId_countryId: { userId: req.userId, countryId: req.params.countryId }
      },
      update: {
        ...(mapNote !== undefined && { mapNote }),
        ...(overviewNote !== undefined && { overviewNote }),
        ...(cultureNote !== undefined && { cultureNote }),
        ...(isComplete !== undefined && { isComplete })
      },
      create: {
        userId: req.userId,
        countryId: req.params.countryId,
        mapNote, overviewNote, cultureNote,
        isComplete: isComplete ?? false
      },
      include: { images: true }
    })
    res.json(worksheet)
  } catch (err) { next(err) }
})

// ─── 이미지 업로드 ─────────────────────────────────────────────
// POST /api/worksheets/:countryId/images
router.post('/:countryId/images', authMiddleware, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: '이미지가 없습니다.' })

    const { imageType } = req.body  // FLAG | COSTUME | FOOD | LANDMARK
    const validTypes = ['FLAG', 'COSTUME', 'FOOD', 'LANDMARK']
    if (!validTypes.includes(imageType)) {
      return res.status(400).json({ error: '유효하지 않은 이미지 타입입니다.' })
    }

    // 학습지가 없으면 먼저 생성
    const worksheet = await prisma.worksheet.upsert({
      where: {
        userId_countryId: { userId: req.userId, countryId: req.params.countryId }
      },
      update: {},
      create: { userId: req.userId, countryId: req.params.countryId }
    })

    const fileUrl = `/uploads/worksheets/${req.file.filename}`

    const image = await prisma.worksheetImage.create({
      data: { worksheetId: worksheet.id, imageType, fileUrl }
    })

    res.status(201).json(image)
  } catch (err) { next(err) }
})

// ─── 이미지 삭제 ───────────────────────────────────────────────
// DELETE /api/worksheets/images/:imageId
router.delete('/images/:imageId', authMiddleware, async (req, res, next) => {
  try {
    const image = await prisma.worksheetImage.findUnique({
      where: { id: req.params.imageId },
      include: { worksheet: true }
    })

    if (!image) return res.status(404).json({ error: '이미지를 찾을 수 없습니다.' })
    if (image.worksheet.userId !== req.userId) {
      return res.status(403).json({ error: '권한이 없습니다.' })
    }

    // 파일 삭제
    const filePath = path.join(__dirname, '../..', image.fileUrl)
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

    await prisma.worksheetImage.delete({ where: { id: req.params.imageId } })
    res.json({ message: '삭제되었습니다.' })
  } catch (err) { next(err) }
})

export default router
