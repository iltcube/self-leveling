import { getDb, type EventDto } from './db'
import type { DomainEvent } from '../model'

// DTO <-> domain мапперы. Сейчас структура совпадает, но явные функции —
// шов под будущие миграции формата хранения.
function toDto(event: DomainEvent): EventDto {
  return event
}

function toDomain(dto: EventDto): DomainEvent {
  return dto
}

// События иммутабельны — только append.
export async function appendEvent(event: DomainEvent): Promise<void> {
  const db = await getDb()
  await db.put('events', toDto(event))
}

// Читает все события, сортирует по occurredAt (хронологический порядок для fold).
export async function loadAllEvents(): Promise<DomainEvent[]> {
  const db = await getDb()
  const dtos = await db.getAll('events')
  return dtos
    .map(toDomain)
    .sort((a, b) => (a.occurredAt < b.occurredAt ? -1 : a.occurredAt > b.occurredAt ? 1 : 0))
}
