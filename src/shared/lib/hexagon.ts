// Чистая геометрия радара: точки по N осям, начиная сверху и по часовой стрелке.

export interface Point {
  x: number
  y: number
}

function axisAngle(index: number, count: number): number {
  // -90° — старт сверху; по часовой стрелке.
  return (-Math.PI / 2) + (index / count) * Math.PI * 2
}

// Вершины правильного многоугольника (контур осей).
export function polygonVertices(count: number, radius: number, cx: number, cy: number): Point[] {
  const pts: Point[] = []
  for (let i = 0; i < count; i++) {
    const a = axisAngle(i, count)
    pts.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius })
  }
  return pts
}

// Точки значений (values нормированы 0..1) по осям.
export function radarPoints(
  values: number[],
  radius: number,
  cx: number,
  cy: number,
): Point[] {
  return values.map((v, i) => {
    const a = axisAngle(i, values.length)
    const r = Math.max(0, Math.min(1, v)) * radius
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }
  })
}

export function pointsToPath(points: Point[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}
