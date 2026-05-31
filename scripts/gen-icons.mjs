// Генератор PWA-иконок без внешних зависимостей: рисуем растр и кодируем PNG через zlib.
// Сюжет: «магический» гексагон в тон темы на тёмном фоне #0b0b12.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')
mkdirSync(OUT_DIR, { recursive: true })

const BG = [0x0b, 0x0b, 0x12]
const ACCENT = [0x8b, 0x6c, 0xff]
const ACCENT2 = [0x4f, 0xd6, 0xe0]

function hexVertices(cx, cy, r) {
  const pts = []
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * Math.PI * 2
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return pts
}

function pointInPolygon(x, y, poly) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    if (intersect) inside = !inside
  }
  return inside
}

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t)
}

function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]
}

function renderIcon(size, maskable) {
  const cx = size / 2
  const cy = size / 2
  // У maskable больше отступ (safe zone), чтобы не обрезалось масками.
  const outer = size * (maskable ? 0.36 : 0.46)
  const inner = outer * 0.84
  const core = outer * 0.34

  const outerHex = hexVertices(cx, cy, outer)
  const innerHex = hexVertices(cx, cy, inner)
  const coreHex = hexVertices(cx, cy, core)

  const buf = Buffer.alloc(size * size * 4)
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = (py * size + px) * 4
      let color = BG

      // Лёгкий радиальный подсвет в центре.
      const dist = Math.hypot(px - cx, py - cy) / outer
      const glow = Math.max(0, 1 - dist) * 0.18
      color = mix(BG, ACCENT, glow)

      if (pointInPolygon(px, py, coreHex)) {
        color = mix(BG, ACCENT2, 0.55)
      } else if (pointInPolygon(px, py, innerHex)) {
        color = mix(BG, ACCENT, 0.22)
      }
      // Кольцо: внутри outer, но не внутри inner.
      if (pointInPolygon(px, py, outerHex) && !pointInPolygon(px, py, innerHex)) {
        color = ACCENT
      }

      buf[idx] = color[0]
      buf[idx + 1] = color[1]
      buf[idx + 2] = color[2]
      buf[idx + 3] = 255
    }
  }
  return buf
}

// --- Минимальный PNG-энкодер (RGBA, без интерлейса) ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crc])
}

function encodePng(rgba, size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  // фильтр 0 в начале каждой строки
  const stride = size * 4
  const raw = Buffer.alloc((stride + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = deflateSync(raw)
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

function write(name, size, maskable) {
  const rgba = renderIcon(size, maskable)
  writeFileSync(join(OUT_DIR, name), encodePng(rgba, size))
  console.log('wrote', name)
}

write('icon-192.png', 192, false)
write('icon-512.png', 512, false)
write('icon-maskable-512.png', 512, true)
