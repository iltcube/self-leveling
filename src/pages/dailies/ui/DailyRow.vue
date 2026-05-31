<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DIFFICULTY_LABELS, XP_BY_DIFFICULTY, type Habit } from '../../../model'
import StatBadge from '../../../shared/ui-kit/StatBadge.vue'

const props = defineProps<{ habit: Habit; done: boolean }>()
const emit = defineEmits<{ toggle: []; open: [] }>()

const router = useRouter()
const xp = computed(() => XP_BY_DIFFICULTY[props.habit.difficulty])

function openDetail() {
  emit('open')
  router.push(`/dailies/${props.habit.id}`)
}
</script>

<template>
  <div class="row" :data-done="done ? '' : undefined">
    <button class="body" @click="openDetail">
      <div class="top">
        <span class="name">{{ habit.name }}</span>
        <StatBadge :stat="habit.statType" size="sm" />
      </div>
      <div class="meta">
        <span>{{ DIFFICULTY_LABELS[habit.difficulty] }}</span>
        <span class="dot">·</span>
        <span class="xp">+{{ xp }} XP</span>
      </div>
    </button>

    <button class="check" :aria-pressed="done" aria-label="Отметить выполнение" @click="emit('toggle')">
      <span v-if="done">✓</span>
    </button>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: stretch;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  transition:
    border-color 0.2s ease,
    opacity 0.2s ease;
}
.row[data-done] {
  border-color: color-mix(in srgb, var(--success) 45%, var(--border));
}
.body {
  flex: 1;
  text-align: left;
  background: none;
  border: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: 0;
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}
.name {
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
}
.row[data-done] .name {
  color: var(--text-muted);
  text-decoration: line-through;
}
.meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--fs-xs);
  color: var(--text-faint);
}
.xp {
  color: var(--accent-2);
}
.check {
  width: 44px;
  align-self: center;
  height: 44px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  background: var(--bg-elevated);
  color: var(--success);
  font-size: var(--fs-lg);
  display: grid;
  place-items: center;
  transition:
    transform 0.12s ease,
    background 0.2s ease,
    border-color 0.2s ease;
}
.check:active {
  transform: scale(0.9);
}
.row[data-done] .check {
  background: color-mix(in srgb, var(--success) 22%, transparent);
  border-color: var(--success);
}
</style>
