<script setup lang="ts">
import { onMounted } from 'vue'
import AppShell from './shared/ui/AppShell.vue'
import { useGameStore } from './stores/useGameStore'

// Загружаем журнал событий из IndexedDB один раз при старте.
const game = useGameStore()
onMounted(() => {
  void game.init()
})
</script>

<template>
  <AppShell>
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </AppShell>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
