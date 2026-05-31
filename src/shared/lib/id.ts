// Идентификатор для UI-нужд (ключи списков, id тостов). Доменные id создаёт model/.
// Дублируем безопасный fallback здесь, т.к. shared/lib не зависит от слоёв.
export function createId(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') {
    try {
      return c.randomUUID()
    } catch {
      // небезопасный контекст (HTTP по LAN-IP) — падаем во fallback
    }
  }
  const bytes = new Uint8Array(16)
  if (c && typeof c.getRandomValues === 'function') {
    c.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  let out = ''
  for (let i = 0; i < 16; i++) {
    out += (bytes[i] + 0x100).toString(16).slice(1)
    if (i === 3 || i === 5 || i === 7 || i === 9) out += '-'
  }
  return out
}
