// Маленькие хелперы случайности (для частиц/«моти» в 3D-сцене).

export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}
