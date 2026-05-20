// src/index.js
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import path from 'path'

import userRoutes from './routes/users.js'
import passportRoutes from './routes/passports.js'
import continentRoutes from './routes/continents.js'
import countryRoutes from './routes/countries.js'
import gameRoutes from './routes/games.js'
import visitRoutes from './routes/visits.js'
import worksheetRoutes from './routes/worksheets.js'
import visaRoutes from './routes/visas.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ─── 미들웨어 ─────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*' }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 업로드된 이미지 정적 서빙
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// ─── 라우터 ──────────────────────────────────────────────────
app.use('/api/users', userRoutes)
app.use('/api/passports', passportRoutes)
app.use('/api/continents', continentRoutes)
app.use('/api/countries', countryRoutes)
app.use('/api/games', gameRoutes)
app.use('/api/visits', visitRoutes)
app.use('/api/worksheets', worksheetRoutes)
app.use('/api/visas', visaRoutes)

// ─── 헬스체크 ─────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ─── 에러 핸들러 ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    error: err.message || '서버 오류가 발생했습니다.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
})

app.listen(PORT, () => {
  console.log(`🚀 서버 실행 중: http://localhost:${PORT}`)
})
