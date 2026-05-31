<script setup lang="ts">
import BottomNav from './BottomNav.vue'
import AppToast from '../ui-kit/AppToast.vue'
</script>

<template>
  <div class="shell">
    <main class="content">
      <slot />
    </main>
    <BottomNav />
    <AppToast />
  </div>
</template>

<style scoped>
/* Скролл — на уровне документа; навбар фиксирован к низу экрана (position: fixed),
   поэтому контенту снизу нужен отступ под навбар + зону home-indicator. */
.shell {
  min-height: 100dvh;
}
.content {
  padding: calc(var(--safe-top) + var(--space-4)) var(--space-4);
  padding-left: calc(var(--safe-left) + var(--space-4));
  padding-right: calc(var(--safe-right) + var(--space-4));
  /* запас под фиксированный навбар, его safe-area и выступающую кнопку «+» */
  padding-bottom: calc(var(--bottom-nav-h) + var(--safe-bottom) + var(--space-6));
}
</style>
