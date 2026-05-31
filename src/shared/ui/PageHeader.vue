<script setup lang="ts">
import { useRouter } from 'vue-router'

withDefaults(defineProps<{ title: string; back?: boolean }>(), { back: false })
const router = useRouter()
</script>

<template>
  <header class="header">
    <button v-if="back" class="back" aria-label="Назад" @click="router.back()">‹</button>
    <h1 class="title">{{ title }}</h1>
    <div class="actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 40px;
  margin-bottom: var(--space-4);
}
.back {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  font-size: var(--fs-xl);
  line-height: 1;
}
.title {
  flex: 1;
  font-size: var(--fs-xl);
  font-weight: var(--fw-bold);
}
.actions {
  display: flex;
  gap: var(--space-2);
}
</style>
