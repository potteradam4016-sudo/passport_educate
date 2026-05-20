// scripts/seed.js
// 기본 대륙 + 10개 대표 국가 더미 데이터 삽입
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'
dotenv.config()

const prisma = new PrismaClient()

const continents = [
  { nameKo: '아시아', nameEn: 'Asia', population: 4700000000n, areaKm2: 44579000, countryCount: 49, climate: '열대~냉대', colorHex: '#F4A261', description: '세계에서 가장 크고 인구가 많은 대륙' },
  { nameKo: '유럽', nameEn: 'Europe', population: 748000000n, areaKm2: 10530000, countryCount: 44, climate: '온대~냉대', colorHex: '#6A9FBE', description: '선진국이 밀집한 대륙' },
  { nameKo: '아프리카', nameEn: 'Africa', population: 1400000000n, areaKm2: 30370000, countryCount: 54, climate: '열대~사막', colorHex: '#A8D5A2', description: '세계에서 두 번째로 큰 대륙' },
  { nameKo: '아메리카', nameEn: 'Americas', population: 1030000000n, areaKm2: 42550000, countryCount: 35, climate: '열대~냉대', colorHex: '#C9A84C', description: '신대륙이라 불리는 대륙' },
  { nameKo: '오세아니아', nameEn: 'Oceania', population: 44000000n, areaKm2: 8526000, countryCount: 14, climate: '열대~사막', colorHex: '#E8C4D4', description: '태평양의 섬들로 이루어진 대륙' },
]

const countriesData = [
  // 아시아
  {
    continentKey: '아시아',
    nameKo: '중국', nameEn: 'China', capital: '베이징', flagEmoji: '🇨🇳',
    population: 1400000000n, areaKm2: 9596960, language: '중국어(보통화)', currency: '위안(元)',
    isPlayable: true, latitude: 35.86, longitude: 104.19,
    info: { festival: '춘절(설날)', costume: '치파오', food: '베이징 오리', landmark: '만리장성' }
  },
  {
    continentKey: '아시아',
    nameKo: '일본', nameEn: 'Japan', capital: '도쿄', flagEmoji: '🇯🇵',
    population: 125000000n, areaKm2: 377975, language: '일본어', currency: '엔(¥)',
    isPlayable: true, latitude: 36.20, longitude: 138.25,
    info: { festival: '하나미(벚꽃놀이)', costume: '기모노', food: '스시', landmark: '후지산' }
  },
  // 유럽
  {
    continentKey: '유럽',
    nameKo: '프랑스', nameEn: 'France', capital: '파리', flagEmoji: '🇫🇷',
    population: 68000000n, areaKm2: 643801, language: '프랑스어', currency: '유로(€)',
    isPlayable: true, latitude: 46.23, longitude: 2.21,
    info: { festival: '바스티유 기념일', costume: '루이 왕조풍', food: '크루아상', landmark: '에펠탑' }
  },
  {
    continentKey: '유럽',
    nameKo: '러시아', nameEn: 'Russia', capital: '모스크바', flagEmoji: '🇷🇺',
    population: 144000000n, areaKm2: 17098242, language: '러시아어', currency: '루블(₽)',
    isPlayable: true, latitude: 61.52, longitude: 105.31,
    info: { festival: '마슬레니차', costume: '사라판', food: '보르쉬', landmark: '붉은 광장' }
  },
  // 아프리카
  {
    continentKey: '아프리카',
    nameKo: '이집트', nameEn: 'Egypt', capital: '카이로', flagEmoji: '🇪🇬',
    population: 104000000n, areaKm2: 1002450, language: '아랍어', currency: '이집트 파운드',
    isPlayable: true, latitude: 26.82, longitude: 30.80,
    info: { festival: '샴엔나심', costume: '갈라비야', food: '코샤리', landmark: '피라미드' }
  },
  // 아메리카
  {
    continentKey: '아메리카',
    nameKo: '미국', nameEn: 'USA', capital: '워싱턴 D.C.', flagEmoji: '🇺🇸',
    population: 331000000n, areaKm2: 9833520, language: '영어', currency: '달러($)',
    isPlayable: true, latitude: 37.09, longitude: -95.71,
    info: { festival: '추수감사절', costume: '아메리카 원주민 의상', food: '햄버거', landmark: '자유의 여신상' }
  },
  {
    continentKey: '아메리카',
    nameKo: '브라질', nameEn: 'Brazil', capital: '브라질리아', flagEmoji: '🇧🇷',
    population: 215000000n, areaKm2: 8515767, language: '포르투갈어', currency: '헤알(R$)',
    isPlayable: true, latitude: -14.24, longitude: -51.93,
    info: { festival: '리우 카니발', costume: '삼바 의상', food: '슈하스코', landmark: '예수상' }
  },
  // 오세아니아
  {
    continentKey: '오세아니아',
    nameKo: '호주', nameEn: 'Australia', capital: '캔버라', flagEmoji: '🇦🇺',
    population: 26000000n, areaKm2: 7692024, language: '영어', currency: '호주 달러(A$)',
    isPlayable: true, latitude: -25.27, longitude: 133.77,
    info: { festival: '호주의 날', costume: '원주민 바디페인팅', food: '팀탐', landmark: '시드니 오페라하우스' }
  },
  // 추가 아시아
  {
    continentKey: '아시아',
    nameKo: '인도', nameEn: 'India', capital: '뉴델리', flagEmoji: '🇮🇳',
    population: 1400000000n, areaKm2: 3287263, language: '힌디어', currency: '루피(₹)',
    isPlayable: true, latitude: 20.59, longitude: 78.96,
    info: { festival: '디왈리', costume: '사리', food: '난&카레', landmark: '타지마할' }
  },
  {
    continentKey: '유럽',
    nameKo: '영국', nameEn: 'UK', capital: '런던', flagEmoji: '🇬🇧',
    population: 67000000n, areaKm2: 243610, language: '영어', currency: '파운드(£)',
    isPlayable: true, latitude: 55.37, longitude: -3.43,
    info: { festival: '가이 포크스 나이트', costume: '버킹엄 근위대 복장', food: '피시앤칩스', landmark: '빅벤' }
  },
]

async function main() {
  console.log('🌱 시드 데이터 삽입 시작...')

  // 대륙 삽입
  const continentMap = {}
  for (const c of continents) {
    const continent = await prisma.continent.upsert({
      where: { nameKo: c.nameKo },
      update: {},
      create: c
    })
    continentMap[c.nameKo] = continent.id
    console.log(`  ✅ 대륙: ${c.nameKo}`)
  }

  // 국가 삽입
  for (const { continentKey, ...country } of countriesData) {
    await prisma.country.upsert({
      where: { nameKo: country.nameKo },
      update: {},
      create: { ...country, continentId: continentMap[continentKey] }
    })
    console.log(`  ✅ 국가: ${country.flagEmoji} ${country.nameKo}`)
  }

  console.log('\n✨ 시드 완료! 국가별 게임 문제는 나중에 추가하세요.')
  console.log('   → prisma studio에서 직접 추가하거나, 별도 seed 파일 작성')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
