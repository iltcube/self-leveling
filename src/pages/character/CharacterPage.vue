<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useGameStore } from '../../stores/useGameStore'
import { useSystemFeed } from '../../stores/useSystemFeed'
import AppCard from '../../shared/ui-kit/AppCard.vue'
import CharacterCanvas from './ui/CharacterCanvas.vue'
import CharacterSummary from './ui/CharacterSummary.vue'
import MiniHexagon from './ui/MiniHexagon.vue'
import { useAccentColor } from './ui/useAccentColor'

const game = useGameStore()
const { character } = storeToRefs(game)
const { messages } = useSystemFeed()

const { accentColor } = useAccentColor(character)
</script>

<template>
  <div>
    <CharacterCanvas
      class="canvas"
      :accent-color="accentColor"
      :level="character.level"
    />

    <AppCard class="block" :glow="true">
      <CharacterSummary :character="character" />
    </AppCard>

    <div class="row">
      <AppCard class="hex-card">
        <MiniHexagon :stats="character.stats" />
      </AppCard>
      <AppCard class="feed">
        <span class="feed-title">Журнал Системы</span>
        <ul v-if="messages.length" class="feed-list">
          <li v-for="m in messages.slice(0, 5)" :key="m.id" :data-kind="m.kind">
            {{ m.text }}
          </li>
        </ul>
        <p v-else class="feed-empty">Сообщений пока нет.</p>
      </AppCard>
    </div>
  </div>
</template>

<style scoped>
.canvas {
  margin-bottom: var(--space-4);
}
.block {
  margin-bottom: var(--space-4);
}
.row {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.hex-card {
  display: grid;
  place-items: center;
}
.feed {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.feed-title {
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  color: var(--accent-2);
}
.feed-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.feed-list li {
  font-size: var(--fs-sm);
  color: var(--text-muted);
  padding-left: var(--space-3);
  border-left: 2px solid var(--border-strong);
}
.feed-list li[data-kind='rank'] {
  border-color: var(--rank-s);
  color: var(--text);
}
.feed-list li[data-kind='level'] {
  border-color: var(--accent);
}
.feed-list li[data-kind='perfect'] {
  border-color: var(--accent-2);
}
.feed-empty {
  font-size: var(--fs-sm);
  color: var(--text-faint);
}
</style>
