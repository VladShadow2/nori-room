import { access, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const outDir = path.resolve('public/images')
const headers = { 'User-Agent': 'NoriRoomDemo/1.0 (local sushi demo; image fetch)' }

const jobs = [
  { file: 'hero.webp', query: 'sushi platter set', width: 1400 },
  { file: 'set-kioto.webp', query: 'nigiri sushi assortment', width: 1000 },
  { file: 'set-nori.webp', query: 'maki sushi platter', width: 1000 },
  { file: 'set-hosomaki.webp', query: 'hosomaki sushi rolls', width: 1000 },
  { file: 'roll-filadelfiia.webp', query: 'salmon philadelphia sushi roll', width: 1000 },
  { file: 'roll-kaliforniia.webp', query: 'california roll sushi', width: 1000 },
  { file: 'roll-unagi.webp', query: 'unagi eel sushi', width: 1000 },
  { file: 'roll-ovochevyi.webp', query: 'avocado cucumber sushi roll', width: 1000 },
  { file: 'drink-zelenyi-chai.webp', query: 'green tea cup', width: 1000 },
  { file: 'drink-limonad.webp', query: ['homemade lemonade ice', 'pitcher of lemonade', 'lemonade drink glass ice'], width: 1000 },
]

await mkdir(outDir, { recursive: true })
const used = new Set()
const credits = []

for (const job of jobs) {
  const queries = Array.isArray(job.query) ? job.query : [job.query]
  let found = null
  for (const query of queries) {
    found = await findPhoto(query, used)
    if (found) break
  }
  if (!found) throw new Error(`Немає фото для ${job.file}`)
  used.add(found.title)
  const target = path.join(outDir, job.file)
  let bytes = 0
  try {
    await access(target)
    console.log(`${job.file} вже є`)
  } catch {
    const response = await fetch(found.url, { headers })
    if (!response.ok) throw new Error(`${found.url} → ${response.status}`)
    const source = Buffer.from(await response.arrayBuffer())
    const webp = await sharp(source)
      .rotate()
      .resize({ width: job.width, height: Math.round(job.width * 0.75), fit: 'cover', position: 'centre' })
      .webp({ quality: 76 })
      .toBuffer()
    await writeFile(target, webp)
    bytes = webp.length
  }
  credits.push({ file: job.file, ...found.credit, bytes })
  console.log(`${job.file} ${found.credit.author}`)
}

await writeFile(path.join(outDir, 'credits.json'), JSON.stringify(credits, null, 2))

async function findPhoto(query, used) {
  const endpoint = new URL('https://commons.wikimedia.org/w/api.php')
  endpoint.searchParams.set('action', 'query')
  endpoint.searchParams.set('generator', 'search')
  endpoint.searchParams.set('gsrsearch', `${query} filetype:bitmap`)
  endpoint.searchParams.set('gsrnamespace', '6')
  endpoint.searchParams.set('gsrlimit', '12')
  endpoint.searchParams.set('prop', 'imageinfo')
  endpoint.searchParams.set('iiprop', 'url|size|mime|extmetadata')
  endpoint.searchParams.set('iiurlwidth', '1600')
  endpoint.searchParams.set('format', 'json')
  const response = await fetch(endpoint, { headers })
  if (!response.ok) throw new Error(`commons ${response.status}`)
  const data = await response.json()
  const pages = Object.values(data.query?.pages ?? {})
  for (const page of pages) {
    const info = page.imageinfo?.[0]
    if (!info || used.has(page.title)) continue
    if (/painting|wga\d|canvas|portrait|museum|ter borch/i.test(page.title ?? '')) continue
    if (!String(info.mime).startsWith('image/')) continue
    if ((info.thumbwidth ?? info.width ?? 0) < 800) continue
    const meta = info.extmetadata ?? {}
    const license = strip(meta.LicenseShortName?.value ?? '')
    if (!/jpeg|png|webp/i.test(String(info.mime))) continue
    if (!allowedLicense(license)) continue
    return {
      title: page.title,
      url: info.thumburl || info.url,
      credit: {
        title: page.title.replace(/^File:/, ''),
        author: strip(meta.Artist?.value ?? 'невідомий автор'),
        license,
        source: info.descriptionurl,
      },
    }
  }
  return null
}

function allowedLicense(license) {
  const value = license.toLowerCase()
  if (/non-commercial|noncommercial|\bnc\b|\bnd\b|no derivatives/.test(value)) return false
  return /cc0|cc-by|cc by|public domain|\bpd\b/.test(value)
}

function strip(value) {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}
