import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { DomainEvent } from '../model'

// Схема IndexedDB. Журнал событий — единственный стор (append-only).
interface SelfLevelingDB extends DBSchema {
  events: {
    key: string
    value: EventDto
  }
}

// DTO хранения. Сейчас совпадает с доменным событием, но держим отдельный тип
// как точку расширения под будущий настоящий API/миграции.
export type EventDto = DomainEvent

const DB_NAME = 'self-leveling'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<SelfLevelingDB>> | null = null

export function getDb(): Promise<IDBPDatabase<SelfLevelingDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SelfLevelingDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('events', { keyPath: 'id' })
      },
    })
  }
  return dbPromise
}
