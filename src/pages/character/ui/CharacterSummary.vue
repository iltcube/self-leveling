<script setup lang="ts">
import { computed } from 'vue'
import type { CharacterState } from '../../../model'
import { formatDays } from '../../../shared/lib/format'
import RankBadge from '../../../shared/ui-kit/RankBadge.vue'
import XpBar from '../../../shared/ui-kit/XpBar.vue'

const props = defineProps<{ character: CharacterState }>()

const streakText = computed(() => {
  const s = props.character.streak
  if (s.state === 'broken') {
    return s.longest > 0 ? `Прервана · рекорд ${formatDays(s.longest)}` : 'Серия не начата'
  }
  if (s.state === 'atRisk') return `${formatDays(s.current)} · под угрозой`
  return `${formatDays(s.current)} подряд`
})
</script>

<template>
  <div class="summary">
    <div class="top">
      <div class="level">
        <span class="level-num">{{ character.level }}</span>
        <span class="level-cap">УРОВЕНЬ</span>
      </div>
      <RankBadge :rank="character.rank" size="lg" />
    </div>

    <XpBar :value="character.xpIntoLevel" :max="character.xpForNextLevel" show-label />

    <div class="streak" :data-state="character.streak.state">
      <span class="streak-dot" />
      <span>{{ streakText }}</span>
    </div>
  </div>
</template>

<style scoped>
.summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.level {
  display: flex;
  flex-direction: column;
}
.level-num {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  line-height: 1;
}
.level-cap {
  font-size: 9px;
  letter-spacing: 0.2em;
  color: var(--text-faint);
}
.streak {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.streak-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-faint);
}
.streak[data-state='active'] .streak-dot {
  background: var(--success);
  box-shadow: var(--glow) var(--success);
}
.streak[data-state='atRisk'] .streak-dot {
  background: var(--warning);
}
.streak[data-state='broken'] .streak-dot {
  background: var(--danger);
}
</style>
