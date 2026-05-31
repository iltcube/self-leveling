import { ref } from 'vue'
import { createSharedComposable } from '@vueuse/core'
import { createId } from '../shared/lib/id'

// «Голос Системы» — лента сообщений в стиле манхвы + очередь всплывающих тостов.
export type SystemMessageKind = 'level' | 'rank' | 'perfect' | 'streak' | 'info'

export interface SystemMessage {
  id: string
  text: string
  kind: SystemMessageKind
  occurredAt: number
}

const MAX_FEED = 30

// createSharedComposable — единый инстанс на всё приложение (общая лента/тосты).
export const useSystemFeed = createSharedComposable(() => {
  const messages = ref<SystemMessage[]>([])
  const toasts = ref<SystemMessage[]>([])

  function pushSystemMessage(text: string, kind: SystemMessageKind = 'info'): void {
    const message: SystemMessage = {
      id: createId(),
      text,
      kind,
      occurredAt: Date.now(),
    }
    // Новые сверху, лента ограничена.
    messages.value = [message, ...messages.value].slice(0, MAX_FEED)
    toasts.value = [...toasts.value, message]
  }

  function dismissToast(id: string): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return { messages, toasts, pushSystemMessage, dismissToast }
})
